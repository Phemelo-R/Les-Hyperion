# A Tale of Two Waters: Changing Thermal Dynamics in the Benguela Upwelling System

Phemelo Rutlokoane · Research undertaken alongside MSc studies, University of the Western Cape.

A six-part R research workflow exploring coastal and offshore thermal variability in the Benguela system (1982–October 2026), marine heatwaves, wind-driven transport and monthly statistical forecasts through December 2030.

The supplied executed notebooks include analytical source code, figures, interpretations and references. These notebooks document the analytical workflow for this research; the final notebook evaluates historical model performance and presents forecasts with uncertainty.

## Run the sequence

Download these original notebooks into one folder. Use R with the IRkernel Jupyter kernel, running each notebook top to bottom. Work in the same directory, or set `BENGUELA_WORKSPACE` to the same absolute path before opening each kernel. The first notebook includes the package installation commands; install the packages once in a private R console. Set aside several GB of disk space for annual OISST and derived caches.

| Part | Original notebook | Produces |
|---|---|---|
| 1 | [SST_timeseries.ipynb](SST_timeseries.ipynb) | Analysis settings, fixed sampling domain, strip and regional daily estimates, grid-cell monthly SST |
| 2 | [Heatwave_climatology.ipynb](Heatwave_climatology.ipynb) | Daily climatology and anomalies |
| 3 | [Marine_heatwave.ipynb](Marine_heatwave.ipynb) | Event record, annual metrics and descriptive trends |
| 4 | [Benguela_thermal_dynamics.ipynb](Benguela_thermal_dynamics.ipynb) | Spatial temperature slopes, coastal–offshore contrast, Hovmöller diagram, monthly thermal dynamics |
| 5 | [Benguela_wind_forcing.ipynb](Benguela_wind_forcing.ipynb) | Optional ERA5 Ekman transport and exploratory associations |
| 6 | [Benguela_forecast.ipynb](Benguela_forecast.ipynb) | Historical hindcasts, held-out validation, November 2026–December 2030 statistical forecast |

Parts 1–4 form the core observational analysis. Part 5 requires a Copernicus Climate Data Store account and personal access token, configured locally and never committed. Part 6 depends on Part 4, not Part 5. It uses only observations through October 2026 and explicitly separates development hindcasts from the held-out seasons.

Intermediate data and publication-quality PNGs are written to `benguela_workflow/processed/` and `benguela_workflow/figures/`. Annual downloads are cached separately. Each notebook saves its R session information. Keep the cache and derivative data separate from the website repository; they are ignored by Git. For a different study period or sampling mask, use a fresh workspace and rerun every dependent notebook.

## Reproduce and update the notebooks

1. Check the sampled cells and the time coverage using output from Part 1 before interpreting any trends.
2. Run and review all required notebooks, inspect resulting figures, assess model diagnostics and forecast skill, and document any changes to the methods. Do not replace missing values or failed downloads silently.
3. Save notebooks with their actual outputs, remove any personal paths and credentials, then run `npm run build` from the repository root. This creates website reader pages.
4. Keep the research entry consistent with the notebook dates and methods. A statistical outlook is not a climate projection; retain the forecast issue date and uncertainty.
