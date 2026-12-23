/* ============================================================
   Les Hyperion — Site Data
   Edit NOTEBOOKS and RESEARCH to add/update content.
   ============================================================ */

const NOTEBOOK_BASE_PATH = './notebooks/';

// ---- Category configuration ----
const CATEGORIES = {
  'R Fundamentals': {
    color: 'var(--accent)',
    blurb: "Start here if you're new to R. Each part builds on the last.",
    order: 1,
  },
  'Spatial & Remote Sensing': {
    color: 'var(--accent2)',
    blurb: 'Geospatial workflows in R — vector, raster, and satellite imagery.',
    order: 2,
  },
  'Marine & Environmental': {
    color: 'var(--accent3)',
    blurb: 'A Tale of Two Waters — a six-part Benguela research workflow, followed by independent marine notebooks.',
    order: 3,
  },
  'Machine Learning': {
    color: 'var(--accent4)',
    blurb: 'Machine learning applied to ecological and spatial data in R.',
    order: 4,
  },
};

// ---- Notebooks ----
// To add a notebook:
//   1. Drop the .ipynb file into the /notebooks/ folder in your repo.
//   2. Add an entry below. The `file` field must match the filename (without .ipynb).
const NOTEBOOKS = [
  // R Fundamentals
  {
    file: 'Introduction_to_R',
    title: 'Introduction to R',
    featured: true,
    series: 'R Fundamentals',
    part: 1,
    desc: 'A foundation in R: installation, data types, functions, and reading and writing data.',
    date: '2025-08-12',
    category: 'R Fundamentals',
    keywords: ['Base R', 'Functions', 'Data Types'],
    lang: 'R',
  },
  {
    file: 'Data_Manipulation',
    title: 'Data Manipulation in R',
    featured: true,
    series: 'R Fundamentals',
    part: 2,
    desc: 'From data creation to wrangling: tidyverse pipelines, wide/long pivots and the Palmer Penguins dataset.',
    date: '2025-08-13',
    category: 'R Fundamentals',
    keywords: ['Tidyverse', 'dplyr', 'tidyr'],
    lang: 'R',
  },
  {
    file: 'Data_Visualisation',
    title: 'Data Visualisation in R',
    featured: true,
    series: 'R Fundamentals',
    part: 3,
    desc: 'Base R plots to publication-quality facetted ggplots — the complete visualisation toolkit.',
    date: '2025-08-13',
    category: 'R Fundamentals',
    keywords: ['ggplot2', 'Themes', 'Facets'],
    lang: 'R',
  },

  // Spatial & Remote Sensing
  {
    file: 'Introduction_to_Spatial_Mapping999',
    title: 'Introduction to Spatial Mapping and Remote Sensing for Ecology',
    featured: true,
    noPreview: true,
    series: 'Spatial & Remote Sensing',
    part: 1,
    desc: 'An introduction to working with vector and raster spatialdata, and visualising spatial patterns in R. Showcases the type of spatial maps and analyses that can be done with the sf and raster packages.',
    date: '2026-03-24',
    category: 'Spatial & Remote Sensing',
    keywords: ['Spatial Analysis', 'Remote Sensing', 'Raster', 'Vector', 'Projections'],
    lang: 'R',
  },
  {
    file: 'Vector_Data_with_sf',
    title: 'Vector Data with sf',
    series: 'Spatial & Remote Sensing',
    part: 2,
    desc: 'Working with vector spatial data in R using the sf package. Reading, writing, transforming, and visualising points, lines, and polygons.',
    date: '2026-05-01',
    category: 'Spatial & Remote Sensing',
    keywords: ['sf', 'Vector Data', 'Spatial Analysis'],
    lang: 'R',
  },
  {
    file: 'Satellite_imagery_R',
    title: 'Mapping with Satellite Imagery',
    featured: true,
    series: 'Spatial & Remote Sensing',
    part: 3,
    desc: 'Landsat-based NDVI, spectral resolution and RGB composite mapping in R.',
    date: '2026-02-10',
    category: 'Spatial & Remote Sensing',
    keywords: ['Landsat', 'NDVI', 'RGB'],
    lang: 'R',
  },

  // Marine & Environmental
  {
    file: 'SST_timeseries',
    title: 'Benguela I — Acquiring and preparing SST',
    series: 'Benguela thermal dynamics',
    part: 1,
    desc: 'Automated retrieval of NOAA OISST, fixed coastal and offshore masks, spatial weighting and quality control.',
    date: '2026-12-23',
    category: 'Marine & Environmental',
    keywords: ['NOAA OISST', 'NetCDF', 'Spatial sampling'],
    lang: 'R',
  },
  {
    file: 'Heatwave_climatology',
    title: 'Benguela II — Daily climatology and anomalies',
    series: 'Benguela thermal dynamics',
    part: 2,
    desc: 'Construction of a fixed 1982–2011 seasonal reference and 90th-percentile threshold.',
    date: '2026-12-23',
    category: 'Marine & Environmental',
    keywords: ['SST', 'heatwaveR', 'Climatology'],
    lang: 'R',
  },
  {
    file: 'Marine_heatwave',
    title: 'Benguela III — Marine heatwave detection',
    series: 'Benguela thermal dynamics',
    part: 3,
    desc: 'Detecting and characterising sustained thermal extremes; annual exposure, frequency and intensity.',
    date: '2026-12-23',
    category: 'Marine & Environmental',
    keywords: ['Marine heatwaves', 'heatwaveR', 'Extreme events'],
    lang: 'R',
  },
  {
    file: 'Benguela_thermal_dynamics',
    title: 'Benguela IV — Thermal trends and coastal upwelling',
    series: 'Benguela thermal dynamics',
    part: 4,
    desc: 'Mapping SST trends, comparing matched coastal–offshore samples and visualising changes in thermal contrast.',
    date: '2026-12-23',
    category: 'Marine & Environmental',
    keywords: ['Thermal contrast', 'Hovmöller', 'Spatial trends'],
    lang: 'R',
  },
  {
    file: 'Benguela_wind_forcing',
    title: 'Benguela V — Wind stress and Ekman transport',
    series: 'Benguela thermal dynamics',
    part: 5,
    desc: 'Optional ERA5 extension: offshore Ekman transport, coastline orientation and thermal anomaly associations.',
    date: '2026-12-23',
    category: 'Marine & Environmental',
    keywords: ['ERA5', 'Ekman transport', 'Wind forcing'],
    lang: 'R',
  },
  {
    file: 'Benguela_forecast',
    title: 'Benguela VI — Seasonal forecasting and evaluation',
    series: 'Benguela thermal dynamics',
    part: 6,
    desc: 'Temporally structured hindcasts, model selection and monthly SST and thermal contrast forecasts through December 2030.',
    date: '2026-12-23',
    category: 'Marine & Environmental',
    keywords: ['SARIMA', 'ETS', 'Forecast validation'],
    lang: 'R',
  },
  {
    file: 'Diel_vertical_migration_of_Euphausia_lucens',
    title: 'Diel Vertical Migration of Euphausia lucens',
    series: 'Marine & Environmental',
    part: null,
    noPreview: true,
    desc: 'Vertical distribution and life-stage composition of Euphausia lucens at inshore and offshore stations in St Helena Bay over a 48-hour MOCNESS survey.',
    date: '2024-10-01',
    category: 'Marine & Environmental',
    keywords: ['DVM', 'Euphausiids', 'St Helena Bay', 'MOCNESS'],
    lang: 'R',
  },

  // Machine Learning
  {
    file: 'Introduction_to_Machine_Learning',
    title: 'Introduction to Machine Learning',
    featured: true,
    series: 'Machine Learning',
    part: 1,
    desc: 'A practical introduction to machine learning for ecologists — core concepts, model types, and the first end-to-end workflow in R.',
    date: '2026-04-20',
    category: 'Machine Learning',
    keywords: ['Machine Learning', 'Ecology', 'Palmerpenguins', 'Modelling'],
    lang: 'R',
  },
  {
    file: 'Linear_Regression',
    title: 'Linear Regression',
    series: 'Machine Learning',
    part: 2,
    desc: 'A practical introduction to linear regression for ecologists — model fitting, evaluation, and interpretation in R.',
    date: '2026-04-21',
    category: 'Machine Learning',
    keywords: ['Linear Regression', 'Ecology', 'Palmerpenguins', 'Modelling'],
    lang: 'R',
  },
  {
    file: 'Generalized_Linear_Models',
    title: 'Generalized Linear Models',
    series: 'Machine Learning',
    part: 3,
    desc: 'A practical introduction to generalized linear models for ecologists — model fitting, evaluation, and interpretation in R.',
    date: '2026-04-23',
    category: 'Machine Learning',
    keywords: ['Generalized Linear Models', 'Regression', 'Modelling'],
    lang: 'R',
  },
];

// ---- Research ----
// date controls newest-first ordering; use YYYY, YYYY-MM or YYYY-MM-DD.
// Status: in-progress (writing), under-review, published, or complete (project).
// year remains the original project year; date may describe a later manuscript milestone.
// `notebooks` array = file names (without .ipynb) that link from research to the notebook viewer.
// `content` is the full paper text shown in the modal.
const RESEARCH = [
  {
    id: 'benguela-thermal-dynamics',
    date: '2026-12-23',
    year: '2026',
    scene: 'notebook-SST_timeseries',
    title: 'A Tale of Two Waters: Changing Thermal Dynamics in the Benguela Upwelling System',
    venue: 'Independent research workflow',
    authors: 'Phemelo Rutlokoane',
    status: 'complete',
    desc: 'An independent research workflow examining sea surface temperatures, marine heatwave exposure, the coastal–offshore thermal contrast and wind-driven transport in the Benguela system, with a statistical forecast through December 2030. Six executed R notebooks document the methods, results, figures and interpretation.',
    tags: ['Benguela', 'Oceanography', 'NOAA OISST', 'Marine heatwaves', 'Ekman transport', 'Forecasting'],
    color: 'var(--accent3)',
    notebooks: ['SST_timeseries', 'Heatwave_climatology', 'Marine_heatwave', 'Benguela_thermal_dynamics', 'Benguela_wind_forcing', 'Benguela_forecast'],
    content: `
      <h2>Research objective and analytical order</h2>
      <p>The study examines whether coastal and offshore waters in the Benguela system have exhibited contrasting thermal trajectories between January 1982 and October 2026. It investigates how thermal exposure varies with the seasonal cycle and whether wind-driven offshore transport (ERA5, through December 2025) co-varies with the observed contrast.</p>
      <p>The series proceeds from data acquisition to climatology, heatwave detection, spatial trend analysis, an optional ERA5 extension and statistical forecasting. Download the R notebooks into one folder. The intermediate datasets are produced locally and shared between notebooks, so Parts 1–4 should be run in order before Part 6. Part 5 requires separate Copernicus credentials.</p>
      <p>The six notebooks retain the original executed code, figures and interpretations. Part 6 presents statistical forecasts from November 2026 through December 2030, with historical model evaluation and uncertainty intervals. These are exploratory statistical forecasts, not climate projections or operational marine forecasts.</p>
    `,
  },
  {
    id: 'bioscape-sdm',
    date: '2026-12',
    scene: 'field',
    title:
      'Monitoring Leucadendron argenteum populations: exploring opportunities offered by emerging technologies.',
    year: '2025',
    venue: 'JGR: Biogeosciences',
    authors: ["Phemelo Rutlokoane, Dr. Patrick O'Farrell & Dr. Ryan Blanchard"],
    status: 'published',
    doi: 'https://doi.org/10.1029/2026JG009964',
    codeDoi: 'https://doi.org/10.5281/zenodo.22312880',
    desc: "My Honours research investigated the accuracy of NASA's AVIRIS-NG Hyperspectral imagery and LVIS LiDAR in detecting and mapping Silvertree populations across Table Mountain National Park.",
    tags: ['BioSCape', 'Hyperspectral', 'LiDAR', 'Silvertree', 'Fynbos'],
    color: 'var(--accent)',
    notebooks: [],
    content: null,
  },
  {
    id: 'dvm-euphausia-lucens',
    page: 'krill-research.html',
    linkLabel: 'Read the research article',
    date: '2025',
    scene: 'marine',
    title: 'Diel Vertical Migration of Euphausia lucens in St Helena Bay, South Africa',
    year: '2025',
    venue: 'University of the Western Cape',
    authors: 'Phemelo Rutlokoane',
    status: 'complete',
    desc: 'How krill life stages move through the water column: a 48-hour comparison of inshore and offshore stations in St Helena Bay.',
    tags: [
      'DVM',
      'Euphausiids',
      'St Helena Bay',
      'MOCNESS',
      'Zooplankton',
      'Oceanography',
    ],
    color: 'var(--accent3)',
    notebooks: [],
    content: `
      <h2>Abstract</h2>
      <p>blah-blah-blah... to be continued</p>
    `,
  },
  {
    id: 'saldanha-biodiversity-protocol',
    date: '2025',
    scene: 'protocol',
    title: 'Biodiversity Monitoring Protocol for Saldanha Bay Municipality 2025–2030',
    year: '2025',
    venue: 'BCB736 — University of the Western Cape',
    authors: 'Phemelo Rutlokoane',
    status: 'complete',
    desc: 'A structured five-year biodiversity monitoring protocol for Saldanha Bay Municipality, designed to align with the Kunming-Montreal Global Biodiversity Framework and the SBM Spatial Development Framework 2025–2030. Covers 12 State-Pressure-Response indicators, indicator-specific data collection methods, reporting structures, and institutional governance.',
    tags: [
      'Biodiversity Monitoring',
      'Saldanha Bay',
      'KMGBF',
      'Fynbos',
      'QGIS',
      'Spatial Planning',
      'SPR Framework',
    ],
    color: 'var(--accent4)',
    notebooks: [],
    page: 'protocol.html',
    content: null,
  },
  {
    id: 'science-pseudoscience',
    date: '2025',
    year: '2025',
    scene: 'soap',
    title: 'Evaluating Protex Deep Clean Bar Soap: Science or Pseudoscience?',
    venue: 'University coursework · Written evaluation',
    authors: 'Phemelo Rutlokoane',
    status: 'complete',
    desc: 'A literature-based evaluation of product claims, scientific evidence and the distinction between laboratory results and everyday use.',
    tags: ['Scientific literacy', 'Evidence appraisal', 'Product claims'],
    notebooks: [],
    page: 'science-pseudoscience.html',
    linkLabel: 'Read the essay',
    content: null,
  },
  // Add more research entries here following the same structure.
];

/* ============================================================
   Shared notebook card builder
   Defined here so it is available on every page that loads data.js.
   ============================================================ */
function buildNbCard(nb, color) {
  const card = document.createElement('div');
  card.className = 'nb-card fade-up';
  card.style.setProperty('--cat-color', color);

  const fmtDate = (d) => {
    try {
      return new Date(d + 'T00:00:00').toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch (e) {
      return d;
    }
  };

  const codeLines =
    nb.lang === 'Python'
      ? /* HTML */ `<div class="nb-cell-head">In [1]:</div>
          <div class="nb-code-line">import numpy as np</div>
          <div class="nb-code-line">
            from sklearn.ensemble import RandomForestClassifier
          </div>
          <div class="nb-out-line">RandomForestClassifier()</div>`
      : /* HTML */ `<div class="nb-cell-head">In [1]:</div>
          <div class="nb-code-line">library(terra)</div>
          <div class="nb-code-line">r &lt;- rast("scene.tif")</div>
          <div class="nb-code-line">ndvi &lt;- (r$NIR - r$RED) / (r$NIR + r$RED)</div>
          <div class="nb-out-line">class : SpatRaster</div>`;

  card.innerHTML = `
    <div class="nb-preview" data-nb-file="${nb.file}">
      <div class="nb-pattern">${nb.noPreview ? '' : codeLines}</div>
      <div class="nb-type-badge">${nb.lang}</div>
      ${nb.part ? /* HTML */ `<div class="nb-part-badge">PART ${nb.part}</div>` : ''}
    </div>
    <div class="nb-body">
      <div class="nb-meta">
        <span class="nb-cat">${nb.category}</span>
        <span class="nb-date">${fmtDate(nb.date)}</span>
      </div>
      <div class="nb-title">${nb.title}</div>
      <div class="nb-desc">${nb.desc}</div>
      <div class="nb-keywords">
        ${nb.keywords.map((k) => /* HTML */ `<span class="kw">${k}</span>`).join('')}
      </div>
      <div class="nb-footer">
        <span class="nb-author">Phemelo R.</span>
        <span class="nb-open-btn">Open notebook →</span>
      </div>
    </div>`;

  return card;
}

window.buildNbCard = buildNbCard;
