"""Create an illustrative night-mode globe from real relief and 2016 night lights.

Requires NumPy and Pillow. Run from the repository root:
    python scripts/generate-globe-night.py /path/to/BlackMarble_2016_01deg_gray.jpg
Omit the path to retrieve the NASA Earth Observatory image. Rebuild the two
daytime textures before running this script if their sources have changed.
"""
from pathlib import Path
from urllib.request import urlretrieve
import sys
import tempfile

import numpy as np
from PIL import Image

source_url = (
    "https://assets.science.nasa.gov/content/dam/science/esd/eo/images/"
    "imagerecords/144000/144897/BlackMarble_2016_01deg_gray.jpg"
)
assets = Path(__file__).resolve().parent.parent / "assets/globe"


def make_texture(source_file):
    day = np.array(Image.open(assets / "earth-relief-quarter-degree.png").convert("RGB"),
                   dtype=np.float32)
    ocean = np.array(Image.open(assets / "etopo1-quarter-degree.png").convert("RGB"),
                     dtype=np.float32)
    assert day.shape == ocean.shape == (721, 1441, 3)

    # The daytime composite preserves the original bathymetry on fully oceanic
    # pixels. Use its colour differences to soften the coastal transition
    # between blue moonlit relief and the original, dimmed seabed palette.
    land_weight = np.clip(np.max(np.abs(day - ocean), axis=-1, keepdims=True) / 65, 0, 1)
    moonlit_land = day * np.array([0.28, 0.33, 0.44]) + np.array([7, 11, 19])
    background = day * 0.78 * (1 - land_weight) + moonlit_land * land_weight

    with Image.open(source_file) as source:
        assert source.size == (3600, 1800)
        # Convert NASA's pixel-centred equirectangular image to the ETOPO1
        # grid nodes (including the duplicated antimeridian).
        lights = np.array(source.convert("L").resize((1440, 720), Image.Resampling.BOX),
                          dtype=np.float32)
    longitude_nodes = (lights + np.roll(lights, 1, axis=1)) / 2
    longitude_nodes = np.concatenate((longitude_nodes, longitude_nodes[:, :1]), axis=1)
    padded = np.pad(longitude_nodes, ((1, 1), (0, 0)), mode="edge")
    nodes = (padded[:-1] + padded[1:]) / 2

    # Low values from JPEG compression are suppressed. Warm light is a
    # cartographic colour treatment, not measured emitted colour or radiance.
    strength = np.power(np.clip((nodes - 4) / 251, 0, 1), 0.52) * 0.98
    light_colour = np.array([255, 207, 138])
    combined = background * (1 - strength[:, :, None]) + light_colour * strength[:, :, None]
    output = assets / "earth-night-quarter-degree.png"
    Image.fromarray(np.rint(np.clip(combined, 0, 255)).astype(np.uint8),
                    mode="RGB").save(output, optimize=True)
    print(f"{output.name}: {combined.shape[1]} × {combined.shape[0]} pixels")


if len(sys.argv) > 1:
    make_texture(Path(sys.argv[1]))
else:
    with tempfile.TemporaryDirectory() as temporary:
        source_file = Path(temporary) / "BlackMarble_2016_01deg_gray.jpg"
        urlretrieve(source_url, source_file)
        make_texture(source_file)
