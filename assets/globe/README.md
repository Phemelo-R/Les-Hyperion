# Homepage bathymetry

The interactive globe uses **ETOPO1 Global Relief Model (ice-surface, grid-registered)** from NOAA NGDC: Amante, C. & Eakins, B.W. (2009), [DOI: 10.7289/V5C8276M](https://doi.org/10.7289/V5C8276M).

Data accessed 23 December 2026 via [NOAA CoastWatch ERDDAP](https://upwell.pfeg.noaa.gov/erddap/griddap/etopo180.html). The published texture samples every 15th cell of the native 1-arc-minute grid (0.25°; 721 latitudes × 1,441 longitudes, including both antimeridian endpoints). Grid elevations were validated against expected coordinates and linearly colour-mapped with the Les Hyperion bathymetry palette. The land vector overlay is intentionally separate; the raster is an illustrative depth-colour image, not an analytical bathymetry grid or navigational chart.

Rebuild with `python scripts/generate-globe-bathymetry.py` (NumPy and Pillow). To reproduce from a cached source CSV, provide its path as the only argument. Source CSV SHA-256: `20da66a3af66c28b1e58350f596d7b91f35e669e231176ff789d5a394e75b6aa`. Texture SHA-256: `e236dd3749f06768353ed41891f848f9f1ed1ede201942541d8ae6632bf2cff4`.

The underlying image is hosted locally on the site. No live NOAA request is needed to load or rotate the globe.
