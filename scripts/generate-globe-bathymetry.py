"""Build a display texture from NOAA ETOPO1 on a 0.25 degree grid.

Requires numpy and Pillow. Run from the repository root:
  python scripts/generate-globe-bathymetry.py /path/to/etopo-quarter.csv
The optional input is the exact ERDDAP CSV below; omit it to download it.
The PNG is a colour-coded visualisation, not a quantitative depth raster.
"""
from pathlib import Path
from urllib.request import urlretrieve
import tempfile
import sys

import numpy as np
from PIL import Image

source_url = (
    "https://upwell.pfeg.noaa.gov/erddap/griddap/etopo180.csv?"
    "altitude%5B0:15:10800%5D%5B0:15:21600%5D"
)
palette = [
    "#5E24D6", "#22496D", "#042F66", "#054780", "#1074A6",
    "#218EB7", "#48B5D2", "#72D0E1", "#9DDEE7", "#C6EDEC",
]
# Elevations in metres relative to sea level, deepest to shallowest.
elevation_breaks = [-11000, -8000, -6500, -5500, -4500, -3500, -2500, -1500, -500, 0]

def make_texture(csv_path):
    values = np.loadtxt(csv_path, delimiter=",", skiprows=2)
    longitude_count, latitude_count = 1441, 721
    assert values.shape == (latitude_count * longitude_count, 3)
    assert np.all(np.isfinite(values))
    latitude = values[:, 0].reshape(latitude_count, longitude_count)
    longitude = values[:, 1].reshape(latitude_count, longitude_count)
    assert np.allclose(latitude, np.arange(-90, 90.25, 0.25)[:, None])
    assert np.allclose(longitude, np.arange(-180, 180.25, 0.25)[None, :])
    # North-up equirectangular texture. Land is rendered separately as vector
    # polygons on the globe; non-negative elevation is clamped to sea level.
    elevation = values[:, 2].reshape(latitude_count, longitude_count)[::-1]
    rgb = np.array([[int(colour[i:i + 2], 16) for i in (1, 3, 5)] for colour in palette])
    texture = np.stack([
        np.interp(elevation, elevation_breaks, rgb[:, channel])
        for channel in range(3)
    ], axis=-1)
    output = Path(__file__).resolve().parent.parent / "assets/globe/etopo1-quarter-degree.png"
    output.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(np.rint(texture).astype(np.uint8), mode="RGB").save(output, optimize=True)
    print(f"{output.name}: {longitude_count} × {latitude_count}; elevation {elevation.min():.0f} to {elevation.max():.0f} m")

if len(sys.argv) > 1:
    make_texture(Path(sys.argv[1]))
else:
    with tempfile.TemporaryDirectory() as temporary:
        source_file = Path(temporary) / "etopo-quarter.csv"
        urlretrieve(source_url, source_file)
        make_texture(source_file)
