# Homepage bathymetry

The interactive globe uses **ETOPO1 Global Relief Model (ice-surface, grid-registered)** from NOAA NGDC: Amante, C. & Eakins, B.W. (2009), [DOI: 10.7289/V5C8276M](https://doi.org/10.7289/V5C8276M).

Data accessed 23 December 2026 via [NOAA CoastWatch ERDDAP](https://upwell.pfeg.noaa.gov/erddap/griddap/etopo180.html). The published texture samples every 15th cell of the native 1-arc-minute grid (0.25°; 721 latitudes × 1,441 longitudes, including both antimeridian endpoints). Grid elevations were validated against expected coordinates and linearly colour-mapped with the Les Hyperion bathymetry palette. The land vector overlay is intentionally separate; the raster is an illustrative depth-colour image, not an analytical bathymetry grid or navigational chart.

Rebuild with `python scripts/generate-globe-bathymetry.py` (NumPy and Pillow). To reproduce from a cached source CSV, provide its path as the only argument. Source CSV SHA-256: `20da66a3af66c28b1e58350f596d7b91f35e669e231176ff789d5a394e75b6aa`. Texture SHA-256: `e236dd3749f06768353ed41891f848f9f1ed1ede201942541d8ae6632bf2cff4`.

The underlying image is hosted locally on the site. No live NOAA request is needed to load or rotate the globe.

## Terrestrial relief

The primary globe texture now combines the ETOPO1 ocean colours with [Natural Earth I with Shaded Relief, 1:50m](https://www.naturalearthdata.com/downloads/50m-natural-earth-1/50m-natural-earth-i-with-shaded-relief/), version 3.2.0, a public-domain raster derived from satellite land cover and shaded terrain. The 10,800 × 5,400 WGS84 source was obtained from [the official archive](https://naturalearth.s3.amazonaws.com/50m_raster/NE1_50M_SR.zip) on 23 December 2026. Land colours were modestly saturated, and the source was resampled to the same 0.25° grid as the bathymetric texture. Its flat ocean background was removed before resampling; fully oceanic pixels retain their original ETOPO1 palette values. Land relief is intended for cartographic context, not analytical elevation or land-cover measurement.

Rebuild with `python scripts/generate-globe-terrain.py` after generating the bathymetric PNG. An optional path to the original ZIP can be passed to reproduce without another download. Source archive SHA-256: `ae930744c0cf3d10e73c292726b74c81a40490a75829f8299dec9069e5d0e934`. Composite PNG SHA-256: `1da12823a90c3b889a154fca4368af26b6ff9b3de1fad59d32b64a7599521beb`.

Both textures are packaged with the site; if the composite cannot be loaded, the original bathymetry and vector land remain available. Country boundaries and research locations are drawn independently above the projected texture.

## Night-mode relief and observed lights

Dark mode selects a second locally hosted composite from the same daytime land and ocean textures plus NASA Earth Observatory's [Black Marble 2016 grayscale global image](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/). Credit: NASA Earth Observatory, using Suomi NPP VIIRS observations. The 3600 × 1800 (0.1°) image was retrieved from [NASA's downloadable JPEG](https://assets.science.nasa.gov/content/dam/science/esd/eo/images/imagerecords/144000/144897/BlackMarble_2016_01deg_gray.jpg) on 23 December 2026. It was resampled to the same 0.25° grid; faint compression values were suppressed and stronger observed brightness rendered in warm amber. The bathymetric palette was dimmed to 78% brightness (with the legend adjusted to match), and land was colour-treated to suggest moonlight without losing the relief. This is a stylised cartographic composite, not a photograph of present-day Earth, a model of actual moonlight, or a quantitative night-light product; the light observations are from 2016.

Rebuild using `python scripts/generate-globe-night.py` or pass the original JPEG as its only argument. Source JPEG SHA-256: `4d2158f59123dadf0696a1cf8909c45018a1de8d0daab40da04122a5aa7f27c6`. Night texture SHA-256: `00e86e273c829160a7998eb7000ad8c9af204a6d0ec01b6e4182b5ab591223d0`. The globe loads the texture corresponding to the existing site theme, caches loaded images in memory, and falls back to the normal daytime or bathymetry-only texture if the night image cannot be loaded.
