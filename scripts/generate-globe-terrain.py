"""Combine public-domain Natural Earth I terrain and the existing ETOPO1 texture.

Requires NumPy and Pillow. Run from the repository root:
    python scripts/generate-globe-terrain.py /path/to/NE1_50M_SR.zip
Omit the ZIP path to download the source archive. The result is a display
texture, not a quantitative land-cover or elevation dataset.
"""
from pathlib import Path
from urllib.request import urlretrieve
from zipfile import ZipFile
import sys
import tempfile

import numpy as np
from PIL import Image

source_url = "https://naturalearth.s3.amazonaws.com/50m_raster/NE1_50M_SR.zip"
assets = Path(__file__).resolve().parent.parent / "assets/globe"


def make_texture(zip_path):
    with ZipFile(zip_path) as archive:
        with archive.open("NE1_50M_SR/NE1_50M_SR.tif") as source:
            terrain = np.array(Image.open(source).convert("RGB"))
    assert terrain.shape == (5400, 10800, 3)

    # The land-only Natural Earth raster uses a solid RGB(251,251,251)
    # ocean background. Resample as RGBA to avoid a white coastal fringe.
    land = np.any(terrain != 251, axis=-1)
    rgba = Image.fromarray(
        np.dstack((terrain, land.astype(np.uint8) * 255)), mode="RGBA"
    )
    bathymetry = np.array(Image.open(assets / "etopo1-quarter-degree.png").convert("RGB"))
    rows, columns = bathymetry.shape[:2]
    assert (rows, columns) == (721, 1441)

    # Natural Earth's raster is pixel-centred. ETOPO1 is grid-registered,
    # including both antimeridian endpoints. Average the adjacent cell
    # centres on the cyclic longitude axis to match the ETOPO1 nodes.
    cells = np.array(rgba.resize((columns - 1, rows - 1), Image.Resampling.BOX),
                     dtype=np.float32) / 255
    cells[:, :, :3] *= cells[:, :, 3:]
    longitude_nodes = (cells + np.roll(cells, 1, axis=1)) / 2
    longitude_nodes = np.concatenate((longitude_nodes, longitude_nodes[:, :1]), axis=1)
    padded = np.pad(longitude_nodes, ((1, 1), (0, 0), (0, 0)), mode="edge")
    nodes = (padded[:-1] + padded[1:]) / 2

    alpha = nodes[:, :, 3:]
    colour = np.divide(nodes[:, :, :3], alpha, out=np.zeros_like(nodes[:, :, :3]),
                       where=alpha > 0)
    # A restrained saturation adjustment makes land cover legible at globe
    # scale. Retain the source's elevation-derived hillshading and ice colours.
    luminance = np.sum(colour * np.array([0.299, 0.587, 0.114]), axis=-1, keepdims=True)
    colour = np.clip(luminance + (colour - luminance) * 1.30, 0, 1)
    combined = np.rint(colour * alpha * 255 + bathymetry * (1 - alpha)).astype(np.uint8)
    assert np.array_equal(combined[alpha[:, :, 0] == 0], bathymetry[alpha[:, :, 0] == 0])
    assert np.array_equal(nodes[:, 0], nodes[:, -1])
    output = assets / "earth-relief-quarter-degree.png"
    Image.fromarray(combined, mode="RGB").save(output, optimize=True)
    print(f"{output.name}: {columns} x {rows}; original ocean pixels preserved")


if len(sys.argv) > 1:
    make_texture(Path(sys.argv[1]))
else:
    with tempfile.TemporaryDirectory() as temporary:
        archive = Path(temporary) / "NE1_50M_SR.zip"
        urlretrieve(source_url, archive)
        make_texture(archive)
