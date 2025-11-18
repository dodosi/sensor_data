// main_plotly.js
import { loadNodeOptions, loadLocationsByNode } from './fetch_data.js';

let latestTraces = {};      // store last traces per chart (for sync)
let legendSyncAttached = false;

// Utility to create or update a Plotly chart
function createOrUpdatePlot(divId, traces, layout = {}, showLegend = true) {
const defaultLayout = {
  margin: { t: 120, r: 20, l: 50, b: 50 }, // increase top margin
  title: { text: 'Temperature (°C)', font: { size: 18 }, x: 0.5 },
  xaxis: { title: 'Time', rangeslider: { visible: false }, showspikes: true },
  yaxis: { title: 'Value', automargin: true },
  legend: {
    orientation: 'h',
    x: 0.5,
    xanchor: 'center',
    y: 1.15,
    yanchor: 'bottom',
    traceorder: 'normal',
    font: { size: 12 },
    bgcolor: 'rgba(0,0,0,0)',
    bordercolor: 'rgba(0,0,0,0)'
  }
};


  // Merge carefully and ensure rangeslider stays disabled
  const finalLayout = {
    ...defaultLayout,
    ...layout,
    xaxis: {
      ...defaultLayout.xaxis,
      ...(layout.xaxis || {}),
      rangeslider: { visible: false }
    }
  };

  //const config = { responsive: true, displayModeBar: false, scrollZoom: true };
  const config = { 
    responsive: true,
    displayModeBar: true,   // show toolbar
    scrollZoom: true        // zoom with mouse wheel / trackpad
  };

  // Render
  Plotly.react(divId, traces, finalLayout, config);

  // Save traces for legend sync lookup
  latestTraces[divId] = traces;
}

// Attach legend click handler on temperature chart (runs once)
function setupLegendSync() {
  if (legendSyncAttached) return;
  const tempGd = document.getElementById('temperatureChart');
  if (!tempGd) return;

  // Attach handler after a short delay to ensure Plotly internals exist
  // (Plotly.react usually sets up gd.data synchronously, but this is safe)
  setTimeout(() => {
    if (!tempGd.data) return;

    tempGd.on('plotly_legendclick', function(evt) {
      try {
        // Prevent default Plotly behavior
        evt.event && evt.event.preventDefault && evt.event.preventDefault();

        const curveNumber = evt.curveNumber;
        if (typeof curveNumber !== 'number') return false;

        // Name of the clicked trace in the temperature chart
        const tempTr = latestTraces['temperatureChart']?.[curveNumber];
        const traceName = tempTr?.name;
        if (!traceName) return false;

        // Determine current visibility of the clicked trace in temperature chart
        // If .visible is 'legendonly', it's hidden; otherwise treat as visible
        const currentVis = (tempGd.data && tempGd.data[curveNumber] && tempGd.data[curveNumber].visible);
        const isCurrentlyVisible = currentVis !== 'legendonly'; // undefined or true => visible

        // Compute new visibility: if visible -> hide ('legendonly'); otherwise show (true)
        const newVis = isCurrentlyVisible ? 'legendonly' : true;

        // Update temperature chart trace visibility
        Plotly.restyle('temperatureChart', { visible: newVis }, [curveNumber]);

        // Propagate to other charts: find traces with same name and toggle them
        ['humidityChart', 'pressureChart', 'rainChart'].forEach(divId => {
          const traces = latestTraces[divId] || [];
          traces.forEach((t, idx) => {
            if (t && t.name === traceName) {
              Plotly.restyle(divId, { visible: newVis }, [idx]);
            }
          });
        });

      } catch (e) {
        console.error('Legend sync error', e);
      }
      return false; // prevent Plotly default
    });

    legendSyncAttached = true;
  }, 0);
}

// Build and update traces for all charts
function updateCharts(labels, parsedData) {
  // Temperature traces (legend shown here, acts as shared legend)
  const tempTraces = [
    { x: labels, y: parsedData.map(d => d.temperature.aht20[0]), mode: 'lines', type: 'scattergl', name: 'AHT20', line: { color: 'red' } },
    { x: labels, y: parsedData.map(d => d.temperature.sht31[0]), mode: 'lines', type: 'scattergl', name: 'SHT31', line: { color: 'green' } },
    { x: labels, y: parsedData.map(d => d.temperature.bme280[0]), mode: 'lines', type: 'scattergl', name: 'BME280', line: { color: 'blue' } },
    { x: labels, y: parsedData.map(d => d.temperature.htu21[0]), mode: 'lines', type: 'scattergl', name: 'HTU21', line: { color: 'orange' } }
  ];
  createOrUpdatePlot('temperatureChart', tempTraces, { title: 'Temperature (°C)' }, true);

  // Humidity (no legend here - uses temp legend)
  const humidityTraces = [
    { x: labels, y: parsedData.map(d => d.humidity.aht20[0]), mode: 'lines', type: 'scattergl', name: 'AHT20', line: { color: 'red' } },
    { x: labels, y: parsedData.map(d => d.humidity.sht31[0]), mode: 'lines', type: 'scattergl', name: 'SHT31', line: { color: 'green' } },
    { x: labels, y: parsedData.map(d => d.humidity.bme280[0]), mode: 'lines', type: 'scattergl', name: 'BME280', line: { color: 'blue' } },
    { x: labels, y: parsedData.map(d => d.humidity.htu21[0]), mode: 'lines', type: 'scattergl', name: 'HTU21', line: { color: 'orange' } }
  ];
  createOrUpdatePlot('humidityChart', humidityTraces, { title: 'Humidity (%)' }, false);

  // Pressure (no legend)
  const pressureTraces = [
    { x: labels, y: parsedData.map(d => d.pressure[0]), mode: 'lines', type: 'scattergl', name: 'Pressure', line: { color: 'purple' } }
  ];
  createOrUpdatePlot('pressureChart', pressureTraces, { title: 'Pressure (hPa)' }, false);

  // Rain (no legend)
  const rainTraces = [
    { x: labels, y: parsedData.map(d => d.rain.intensity), mode: 'lines', type: 'scattergl', name: 'Rain Intensity', line: { color: 'navy' } },
    { x: labels, y: parsedData.map(d => d.rain.volume), mode: 'lines', type: 'scattergl', name: 'Rain Volume', line: { color: 'teal' } }
  ];
  createOrUpdatePlot('rainChart', rainTraces, { title: 'Rainfall (mm)' }, false);

  // Attach legend sync handler (once)
  setupLegendSync();
}

// Fetch data and update charts
export async function fetchDataAndUpdateCharts(nodeId, timeRange) {
  if (!nodeId || !timeRange) return;

  try {
    const res = await fetch(`api/get_data.php?node_id=${encodeURIComponent(nodeId)}&time_range=${encodeURIComponent(timeRange)}`);
    const data = await res.json();

   // inside fetchDataAndUpdateCharts
if (!Array.isArray(data) || data.length === 0) {
  console.warn("No data returned for selected node/time.");
  ['temperatureChart','humidityChart','pressureChart','rainChart'].forEach(divId => {
    Plotly.react(divId, [], { title: 'No data' });
  });
  return;
}

// Parse safely, skipping null/invalid
const parsedData = data
  .map(d => {
    if (!d || !d.data) return null;
    try {
      return JSON.parse(d.data);
    } catch {
      return null;
    }
  })
  .filter(d => d !== null);

if (parsedData.length === 0) {
  console.warn("Parsed data is empty or invalid.");
  ['temperatureChart','humidityChart','pressureChart','rainChart'].forEach(divId => {
    Plotly.react(divId, [], { title: 'No data' });
  });
  return;
}
    const labels = data.map(d => d.timestamp);

    updateCharts(labels, parsedData);

  } catch (err) {
    console.error('Error fetching chart data:', err);
    // clear charts on error
    ['temperatureChart','humidityChart','pressureChart','rainChart'].forEach(divId => {
      Plotly.react(divId, [], { margin: { t: 110, r: 20, l: 50, b: 50 } }, { displayModeBar: false });
      latestTraces[divId] = [];
    });
  }
}

// DOM wiring + auto refresh + initial load
document.addEventListener('DOMContentLoaded', async () => {
  const nodeSelect = document.getElementById('nodeSelect');
  const timeSelect = document.getElementById('timeSelect');
  const locationTitle = document.getElementById('locationTitle');
  const resetZoomBtn = document.getElementById('resetZoom');

  // populate node select
  await loadNodeOptions();

  // when node changes update location title and charts
  nodeSelect.addEventListener('change', async () => {
    const nodeId = nodeSelect.value;
    fetchDataAndUpdateCharts(nodeId, timeSelect.value);
    const loc = await loadLocationsByNode(nodeId);
    if (locationTitle) locationTitle.textContent = `Node Location: ${loc || 'Unknown'}`;
  });

  // time range changes
  timeSelect.addEventListener('change', () => {
    fetchDataAndUpdateCharts(nodeSelect.value, timeSelect.value);
  });

  // reset zoom button
  if (resetZoomBtn) {
    resetZoomBtn.addEventListener('click', () => {
      ['temperatureChart','humidityChart','pressureChart','rainChart'].forEach(divId => {
        Plotly.relayout(divId, { 'xaxis.autorange': true, 'yaxis.autorange': true });
      });
    });
  }

  // initial load (after nodes populated)
  if (nodeSelect.value) {
    const loc = await loadLocationsByNode(nodeSelect.value);
    if (locationTitle) locationTitle.textContent = `Node Location: ${loc || 'Unknown'}`;
    fetchDataAndUpdateCharts(nodeSelect.value, timeSelect.value);
  }

  // auto refresh
  setInterval(() => fetchDataAndUpdateCharts(nodeSelect.value, timeSelect.value), 5 * 60 * 1000);
});

window.zoomIn = function() {
  ['temperatureChart','humidityChart','pressureChart','rainChart'].forEach(divId => {
    Plotly.relayout(divId, { 
      'xaxis.range': [null, null], // auto
      'yaxis.range': [null, null]
    });
    Plotly.relayout(divId, { 'xaxis.autorange': false, 'yaxis.autorange': false });
  });
};

window.zoomOut = function() {
  ['temperatureChart','humidityChart','pressureChart','rainChart'].forEach(divId => {
    Plotly.relayout(divId, { 'xaxis.autorange': true, 'yaxis.autorange': true });
  });
};

window.resetZoom = function() {
  ['temperatureChart','humidityChart','pressureChart','rainChart'].forEach(divId => {
    Plotly.relayout(divId, { 'xaxis.autorange': true, 'yaxis.autorange': true });
  });
};
