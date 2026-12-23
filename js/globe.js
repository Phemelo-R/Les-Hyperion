'use strict';
(() => {
  const canvas = document.getElementById('globe');
  if (!canvas || !window.d3 || !window.topojson || !window.LH_WORLD) return;
  const locations = window.LH_LANDSCAPES || [];
  const textureUrls = {
    day: new URL('../assets/globe/earth-relief-quarter-degree.png', document.currentScript.src),
    night: new URL('../assets/globe/earth-night-quarter-degree.png', document.currentScript.src),
    fallback: new URL('../assets/globe/etopo1-quarter-degree.png', document.currentScript.src),
  };
  let selectedLocation = 0;
  const context = canvas.getContext('2d'),
    world = window.LH_WORLD,
    land = topojson.feature(world, world.objects.land),
    borders = topojson.mesh(
      world,
      world.objects.countries,
      (first, second) => first !== second,
    ),
    graticule = d3.geoGraticule10(),
    projection = d3.geoOrthographic().clipAngle(90),
    path = d3.geoPath(projection, context),
    reduced = matchMedia('(prefers-reduced-motion:reduce)'),
    motion = document.getElementById('globe-motion');
  let width = 500,
    ratio = 1,
    longitude = -30,
    latitude = 16,
    rotation = !reduced.matches,
    visible = true,
    dragging = false,
    dragX = 0,
    lastFrame = 0,
    frame = 0;
  // North-up Natural Earth land relief and ETOPO1 seabed texture.
  // Reproject the composite on each change of globe orientation.
  // A bounded raster size and cached paused view keep animation lightweight.
  const bathymetryCanvas = document.createElement('canvas');
  const bathymetryContext = bathymetryCanvas.getContext('2d');
  const bathymetryLegend = document.getElementById('globe-bathymetry-legend');
  const terrainCredit = document.getElementById('globe-terrain-credit');
  const nightCredit = document.getElementById('globe-night-credit');
  const textureCache = new Map();
  const loadingTextures = new Set();
  const failedTextures = new Set();
  let activeTextureKind = null;
  let landRelief = false;
  let bathymetryTexture = null;
  let gpuBathymetry = null;
  let globePixels = null;
  let viewSamples = null;
  let cachedLongitude = NaN;
  let cachedLatitude = NaN;
  const radians = Math.PI / 180;

  // Prefer texture projection on the GPU. The CPU renderer below remains
  // available on browsers without WebGL, including low-power devices.
  function createGpuBathymetry(image) {
    const surface = document.createElement('canvas');
    const gl = surface.getContext('webgl', {
      alpha: true, antialias: false, preserveDrawingBuffer: true,
    });
    if (!gl) return null;
    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(shader));
      }
      return shader;
    };
    const vertex = compile(gl.VERTEX_SHADER, `
      attribute vec2 position;
      varying vec2 point;
      void main() {
        point = position;
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `);
    const fragment = compile(gl.FRAGMENT_SHADER, `
      precision highp float;
      varying vec2 point;
      uniform sampler2D relief;
      uniform float rotation;
      uniform float cosine;
      uniform float sine;
      const float PI = 3.141592653589793;
      void main() {
        float r2 = dot(point, point);
        if (r2 > 1.0) {
          gl_FragColor = vec4(0.0);
          return;
        }
        float z = sqrt(max(0.0, 1.0 - r2));
        float lon = atan(point.x, z * cosine + point.y * sine) - rotation;
        float lat = asin(clamp(point.y * cosine - z * sine, -1.0, 1.0));
        float u = fract(lon / (2.0 * PI) + 0.5);
        float v = 0.5 - lat / PI;
        gl_FragColor = texture2D(relief, vec2(u, v));
      }
    `);
    const program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program));
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const sampler = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sampler);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.uniform1i(gl.getUniformLocation(program, 'relief'), 0);
    const uniforms = {
      rotation: gl.getUniformLocation(program, 'rotation'),
      cosine: gl.getUniformLocation(program, 'cosine'),
      sine: gl.getUniformLocation(program, 'sine'),
    };
    return { surface, gl, uniforms, lastSize: 0, lastLongitude: NaN, lastLatitude: NaN };
  }

  function drawGpuBathymetry(radius, centre) {
    const { surface, gl, uniforms } = gpuBathymetry;
    if (gl.isContextLost()) {
      gpuBathymetry = null;
      return false;
    }
    const size = Math.min(960, Math.max(160, Math.round(radius * 2 * ratio)));
    if (gpuBathymetry.lastSize !== size) {
      surface.width = size;
      surface.height = size;
      gl.viewport(0, 0, size, size);
      gpuBathymetry.lastSize = size;
      gpuBathymetry.lastLongitude = NaN;
    }
    if (gpuBathymetry.lastLongitude !== longitude || gpuBathymetry.lastLatitude !== latitude) {
      gl.uniform1f(uniforms.rotation, ((longitude % 360 + 540) % 360 - 180) * radians);
      gl.uniform1f(uniforms.cosine, Math.cos(latitude * radians));
      gl.uniform1f(uniforms.sine, Math.sin(latitude * radians));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gpuBathymetry.lastLongitude = longitude;
      gpuBathymetry.lastLatitude = latitude;
    }
    context.save();
    context.beginPath();
    path({ type: 'Sphere' });
    context.clip();
    context.drawImage(surface, centre - radius, centre - radius, radius * 2, radius * 2);
    context.restore();
    return true;
  }

  function prepareView(size) {
    bathymetryCanvas.width = size;
    bathymetryCanvas.height = size;
    globePixels = bathymetryContext.createImageData(size, size);
    const points = [];
    const offsets = [];
    for (let row = 0; row < size; row++) {
      const y = 1 - (2 * row + 1) / size;
      for (let column = 0; column < size; column++) {
        const x = (2 * column + 1) / size - 1;
        const radiusSquared = x * x + y * y;
        if (radiusSquared > 1) continue;
        points.push(x, y, Math.sqrt(1 - radiusSquared));
        offsets.push((row * size + column) * 4);
      }
    }
    viewSamples = { points: Float32Array.from(points), offsets: Uint32Array.from(offsets) };
    cachedLongitude = NaN;
    cachedLatitude = NaN;
  }

  function drawBathymetry(radius, centre) {
    if (!bathymetryTexture || !bathymetryContext) return;
    if (gpuBathymetry && drawGpuBathymetry(radius, centre)) return;
    const size = Math.min(256, Math.max(160, Math.round(radius * 2 * ratio)));
    if (!viewSamples || bathymetryCanvas.width !== size) prepareView(size);
    if (cachedLongitude !== longitude || cachedLatitude !== latitude) {
      const { data, width: columns, height: rows } = bathymetryTexture;
      const { points, offsets } = viewSamples;
      const pixels = globePixels.data;
      const rotation = ((longitude % 360 + 540) % 360 - 180) * radians;
      const cosine = Math.cos(latitude * radians);
      const sine = Math.sin(latitude * radians);
      for (let index = 0; index < offsets.length; index++) {
        const position = index * 3;
        const x = points[position], y = points[position + 1], z = points[position + 2];
        // Invert D3's orthographic longitude/latitude rotation.
        let lon = Math.atan2(x, z * cosine + y * sine) - rotation;
        if (lon < -Math.PI) lon += 2 * Math.PI;
        else if (lon > Math.PI) lon -= 2 * Math.PI;
        const lat = Math.asin(Math.max(-1, Math.min(1, y * cosine - z * sine)));
        const u = (lon / (2 * Math.PI) + 0.5) * (columns - 1);
        const v = (0.5 - lat / Math.PI) * (rows - 1);
        const left = Math.floor(u), top = Math.floor(v);
        const right = Math.min(left + 1, columns - 1);
        const bottom = Math.min(top + 1, rows - 1);
        const horizontal = u - left, vertical = v - top;
        const a = (top * columns + left) * 4, b = (top * columns + right) * 4;
        const c = (bottom * columns + left) * 4, d = (bottom * columns + right) * 4;
        const target = offsets[index];
        for (let channel = 0; channel < 3; channel++) {
          const upper = data[a + channel] * (1 - horizontal) + data[b + channel] * horizontal;
          const lower = data[c + channel] * (1 - horizontal) + data[d + channel] * horizontal;
          pixels[target + channel] = upper * (1 - vertical) + lower * vertical;
        }
        pixels[target + 3] = 255;
      }
      bathymetryContext.putImageData(globePixels, 0, 0);
      cachedLongitude = longitude;
      cachedLatitude = latitude;
    }
    context.save();
    context.beginPath();
    path({ type: 'Sphere' });
    context.clip();
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.drawImage(bathymetryCanvas, centre - radius, centre - radius, radius * 2, radius * 2);
    context.restore();
  }

  function preferredTexture() {
    const choices = document.documentElement.dataset.theme === 'dark'
      ? ['night', 'day', 'fallback']
      : ['day', 'fallback'];
    return choices.find((kind) => !failedTextures.has(kind));
  }

  function activateTexture(kind) {
    if (activeTextureKind === kind) return;
    const cached = textureCache.get(kind);
    activeTextureKind = kind;
    bathymetryTexture = cached.pixels;
    gpuBathymetry = cached.gpu;
    landRelief = kind !== 'fallback';
    // CPU projection is shared; invalidate its paused image on texture swaps.
    cachedLongitude = NaN;
    cachedLatitude = NaN;
    if (terrainCredit) terrainCredit.hidden = !landRelief;
    if (nightCredit) nightCredit.hidden = kind !== 'night';
    if (bathymetryLegend) {
      bathymetryLegend.hidden = false;
      bathymetryLegend.classList.toggle('globe-depth-night', kind === 'night');
    }
    draw(performance.now());
  }

  function updateGlobeTexture() {
    const kind = preferredTexture();
    if (!kind) return; // The original interactive vector globe remains available.
    if (textureCache.has(kind)) {
      activateTexture(kind);
      return;
    }
    if (loadingTextures.has(kind)) return;
    loadingTextures.add(kind);
    const texture = new Image();

    function useFallback(error) {
      loadingTextures.delete(kind);
      failedTextures.add(kind);
      console.warn('Globe texture unavailable:', kind, error);
      updateGlobeTexture();
    }

    texture.onerror = () => useFallback('Image failed to load');
    texture.onload = () => {
      try {
        const source = document.createElement('canvas');
        source.width = texture.naturalWidth;
        source.height = texture.naturalHeight;
        const sourceContext = source.getContext('2d', { willReadFrequently: true });
        sourceContext.drawImage(texture, 0, 0);
        const pixels = sourceContext.getImageData(0, 0, source.width, source.height);
        let gpu = null;
        try {
          gpu = createGpuBathymetry(texture);
        } catch (error) {
          console.warn('Using CPU relief renderer:', error.message);
        }
        // Cache each theme once. A delayed image must not override a newer
        // theme selection, and switching themes does not reset the globe.
        textureCache.set(kind, { pixels, gpu });
        loadingTextures.delete(kind);
        if (preferredTexture() === kind) activateTexture(kind);
      } catch (error) {
        useFallback(error.message);
      }
    };
    texture.src = textureUrls[kind].href;
  }

  const label = () => {
    motion.textContent = rotation ? 'Pause' : 'Rotate';
    motion.setAttribute('aria-pressed', String(!rotation));
  };
  const draw = (time) => {
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, width);
    const radius = width * 0.405,
      centre = width / 2,
      dark = document.documentElement.dataset.theme === 'dark';
    projection.scale(radius).translate([centre, centre]).rotate([longitude, latitude]);
    context.save();
    context.translate(centre, centre);
    context.rotate(-0.48);
    context.strokeStyle = dark ? '#3E5878' : '#CEDCEB';
    context.lineWidth = 0.7;
    context.beginPath();
    context.ellipse(0, 0, radius * 1.16, radius * 0.73, 0, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([1, 7]);
    context.beginPath();
    context.arc(0, 0, radius * 1.105, 0, Math.PI * 2);
    context.stroke();
    context.restore();
    context.beginPath();
    path({ type: 'Sphere' });
    context.fillStyle = dark ? '#174574' : '#3978B4';
    context.fill();
    drawBathymetry(radius, centre);
    context.beginPath();
    path(graticule);
    context.strokeStyle = bathymetryTexture ? '#D6EAF044' : '#A6C5E088';
    context.lineWidth = 0.45;
    context.stroke();
    // The composite already contains coastlines and terrestrial relief.
    // Keep the original vector land only for the texture-loading fallback.
    if (!landRelief) {
      context.beginPath();
      path(land);
      context.fillStyle = bathymetryTexture
        ? (dark ? '#789B80' : '#A0BA94')
        : (dark ? '#A6B1C0' : '#CCCCCC');
      context.fill();
      context.strokeStyle = bathymetryTexture ? '#E0EAD480' : '#E8EDF480';
      context.lineWidth = 0.6;
      context.stroke();
    }
    context.beginPath();
    path(borders);
    context.strokeStyle = landRelief
      ? (activeTextureKind === 'night' ? '#BACCE04F' : '#46513B88')
      : bathymetryTexture ? '#587B6799' : '#8796A8';
    context.lineWidth = 0.5;
    context.stroke();
    const shading = context.createRadialGradient(
      centre - radius * 0.4,
      centre - radius * 0.4,
      radius * 0.12,
      centre,
      centre,
      radius,
    );
    shading.addColorStop(0, '#ffffff00');
    shading.addColorStop(0.66, '#071B3609');
    shading.addColorStop(1, '#0613296B');
    context.beginPath();
    path({ type: 'Sphere' });
    context.fillStyle = shading;
    context.fill();
    if (activeTextureKind === 'night') {
      // Restrained blue atmospheric rim, exclusive to the night globe.
      context.beginPath();
      path({ type: 'Sphere' });
      context.strokeStyle = '#92C6F178';
      context.lineWidth = 1.15;
      context.stroke();
    }
    locations.forEach((place, index) => {
      const city = {
        ...place,
        pulse: index === selectedLocation,
        color: index === selectedLocation ? '#e8bc74' : '#F3F7FC',
      };
      if (d3.geoDistance(city.coordinates, [-longitude, -latitude]) > Math.PI / 2)
        return;
      const [x, y] = projection(city.coordinates);
      if (city.pulse) {
        const progress = reduced.matches ? 0.4 : (time % 2300) / 2300;
        context.globalAlpha = reduced.matches ? 0.65 : 1 - progress;
        context.beginPath();
        context.arc(x, y, 5 + progress * 16, 0, Math.PI * 2);
        context.strokeStyle = city.color;
        context.lineWidth = 1.3;
        context.stroke();
        context.globalAlpha = 1;
      }
      context.beginPath();
      context.arc(x, y, city.pulse ? 4 : 3, 0, Math.PI * 2);
      context.fillStyle = city.color;
      context.fill();
      context.strokeStyle = '#14243E';
      context.lineWidth = 1.2;
      context.stroke();
    });
    [0, 2.1, 4.2].forEach((offset, index) => {
      const angle = (reduced.matches ? 0 : time * 0.000035) + offset,
        orbit = radius * 1.105;
      context.save();
      context.translate(
        centre + Math.cos(angle) * orbit,
        centre + Math.sin(angle) * orbit,
      );
      context.rotate(angle);
      context.fillStyle = index === 0 ? '#c79e59' : dark ? '#9CBCE0' : '#577DA8';
      context.fillRect(-3, -3, 6, 6);
      context.fillRect(-9, -1.5, 4, 3);
      context.fillRect(5, -1.5, 4, 3);
      context.restore();
    });
  };
  const tick = (time) => {
    if (!visible || document.hidden) {
      frame = 0;
      return;
    }
    if (time - lastFrame >= 32) {
      if (rotation && !dragging && !reduced.matches)
        longitude += Math.min(time - lastFrame, 80) * 0.0018;
      lastFrame = time;
      draw(time);
    }
    frame = requestAnimationFrame(tick);
  };
  const resume = () => {
    if (!frame && visible && !document.hidden) {
      lastFrame = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };
  const resize = () => {
    width = canvas.parentElement.clientWidth;
    ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(width * ratio);
    draw(performance.now());
  };
  new ResizeObserver(resize).observe(canvas.parentElement);
  new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      if (!visible && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else resume();
    },
    { threshold: 0.05 },
  ).observe(canvas);
  document.addEventListener('visibilitychange', resume);
  document.addEventListener('themechange', () => {
    updateGlobeTexture();
    draw(performance.now());
  });
  motion.addEventListener('click', () => {
    rotation = !rotation;
    label();
  });
  document.getElementById('globe-reset').addEventListener('click', () => {
    longitude = -30;
    latitude = 16;
    draw(performance.now());
  });
  document.querySelectorAll('[data-landscape]').forEach((button) => {
    button.addEventListener('click', () => {
      selectedLocation = Number(button.dataset.landscape);
      const place = locations[selectedLocation];
      longitude = -place.coordinates[0];
      latitude = -place.coordinates[1];
      rotation = false;
      label();
      document.getElementById('globe-place').textContent = place.name;
      document.getElementById('globe-country').textContent = place.country;
      document.querySelectorAll('[data-landscape]').forEach((item) => {
        item.setAttribute('aria-pressed', String(item === button));
      });
      draw(performance.now());
    });
  });
  canvas.addEventListener('pointerdown', (event) => {
    dragging = true;
    dragX = event.clientX;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (dragging) {
      longitude += (event.clientX - dragX) * 0.35;
      dragX = event.clientX;
      draw(performance.now());
    }
  });
  canvas.addEventListener('pointerup', () => {
    dragging = false;
  });
  canvas.addEventListener('pointercancel', () => {
    dragging = false;
  });
  canvas.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();
      rotation = false;
      label();
      longitude += event.key === 'ArrowRight' ? 8 : event.key === 'ArrowLeft' ? -8 : 0;
      latitude = Math.max(
        -80,
        Math.min(
          80,
          latitude + (event.key === 'ArrowUp' ? 5 : event.key === 'ArrowDown' ? -5 : 0),
        ),
      );
      draw(performance.now());
    }
  });
  reduced.addEventListener('change', () => {
    rotation = !reduced.matches;
    label();
    draw(performance.now());
  });
  label();
  resize();
  resume();
  updateGlobeTexture();
})();
