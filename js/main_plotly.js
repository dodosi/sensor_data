import { loadNodeOptions, loadLocationsByNode } from './fetch_data.js';

let currentNode = null;
let currentTimeRange = 'all';

// Utility to create or update a Plotly chart
function createOrUpdatePlot(divId, traces, layout = {}) {
  const defaultLayout = {
    margin: { t: 40, r: 20, l: 50, b: 50 },
    xaxis: { title: 'Time' },
    yaxis: { title: 'Value' },
    showlegend: true
  };
  Plotly.react(divId, traces, { ...defaultLayout, ...layout }, { responsive: true });
}

// Update all charts
function updateCharts(labels, parsedData) {
  // Temperature
  const tempTraces = [
    { x: labels, y: parsedData.map(d => d.temperature.aht20[0]), mode: 'lines', type: 'scattergl', name: 'AHT20', line: { color: 'red' } },
    { x: labels, y: parsedData.map(d => d.temperature.sht31[0]), mode: 'lines', type: 'scattergl', name: 'SHT31', line: { color: 'green' } },
    { x: labels, y: parsedData.map(d => d.temperature.bme280[0]), mode: 'lines', type: 'scattergl', name: 'BME280', line: { color: 'blue' } },
    { x: labels, y: parsedData.map(d => d.temperature.htu21[0]), mode: 'lines', type: 'scattergl', name: 'HTU21', line: { color: 'orange' } }
  ];
  createOrUpdatePlot('temperatureChart', tempTraces, { title: 'Temperature (°C)' });

  // Humidity
  const humidityTraces = [
    { x: labels, y: parsedData.map(d => d.humidity.aht20[0]), mode: 'lines', type: 'scattergl', name: 'AHT20', line: { color: 'red' } },
    { x: labels, y: parsedData.map(d => d.humidity.sht31[0]), mode: 'lines', type: 'scattergl', name: 'SHT31', line: { color: 'green' } },
    { x: labels, y: parsedData.map(d => d.humidity.bme280[0]), mode: 'lines', type: 'scattergl', name: 'BME280', line: { color: 'blue' } },
    { x: labels, y: parsedData.map(d => d.humidity.htu21[0]), mode: 'lines', type: 'scattergl', name: 'HTU21', line: { color: 'orange' } }
  ];
  createOrUpdatePlot('humidityChart', humidityTraces, { title: 'Humidity (%)' });

  // Pressure
  const pressureTraces = [{ x: labels, y: parsedData.map(d => d.pressure[0]), mode: 'lines', type: 'scattergl', name: 'Pressure', line: { color: 'purple' } }];
  createOrUpdatePlot('pressureChart', pressureTraces, { title: 'Pressure (hPa)' });

  // Rain
  const rainTraces = [
    { x: labels, y: parsedData.map(d => d.rain.intensity), mode: 'lines', type: 'scattergl', name: 'Rain Intensity', line: { color: 'navy' } },
    { x: labels, y: parsedData.map(d => d.rain.volume), mode: 'lines', type: 'scattergl', name: 'Rain Volume', line: { color: 'teal' } }
  ];
  createOrUpdatePlot('rainChart', rainTraces, { title: 'Rainfall (mm)' });
}

// Fetch data and update charts
async function fetchDataAndUpdateCharts(nodeId, timeRange) {
  if (!nodeId || !timeRange) return;
  try {
    const res = await fetch(`api/get_data.php?node_id=${nodeId}&time_range=${timeRange}`);
    const data = await res.json();

    if (!Array.isArray(data) || data.length === 0) {
      // No data: clear all charts
      ['temperatureChart','humidityChart','pressureChart','rainChart'].forEach(divId => {
        Plotly.react(divId, [], { margin: {t: 40, r:20, l:50, b:50} });
      });
      console.warn('No data available for selected node/time.');
      return;
    }

    const parsedData = data.map(d => JSON.parse(d.data));
    const labels = data.map(d => d.timestamp);

    // Temperature
    createOrUpdatePlot('temperatureChart', [
      { x: labels, y: parsedData.map(d => d.temperature.aht20[0]), mode: 'lines', name: 'AHT20', line: { color: 'red' } },
      { x: labels, y: parsedData.map(d => d.temperature.sht31[0]), mode: 'lines', name: 'SHT31', line: { color: 'green' } },
      { x: labels, y: parsedData.map(d => d.temperature.bme280[0]), mode: 'lines', name: 'BME280', line: { color: 'blue' } },
      { x: labels, y: parsedData.map(d => d.temperature.htu21[0]), mode: 'lines', name: 'HTU21', line: { color: 'orange' } }
    ], { title: 'Temperature (°C)' });

    // ... similarly for Humidity, Pressure, Rain (same as before) ...

  } catch (err) {
    console.error('Error fetching charts data:', err);
    // Clear charts on error
    ['temperatureChart','humidityChart','pressureChart','rainChart'].forEach(divId => {
      Plotly.react(divId, [], { margin: {t: 40, r:20, l:50, b:50} });
    });
  }
}


// Event listeners
document.addEventListener('DOMContentLoaded', async () => {
  const nodeSelect = document.getElementById('nodeSelect');
  const timeSelect = document.getElementById('timeSelect');

  await loadNodeOptions();

  nodeSelect.addEventListener('change', () => {
    fetchDataAndUpdateCharts(nodeSelect.value, timeSelect.value);
  });

  timeSelect.addEventListener('change', () => {
    fetchDataAndUpdateCharts(nodeSelect.value, timeSelect.value);
  });

  // Initial load
  fetchDataAndUpdateCharts(nodeSelect.value, timeSelect.value);

  // Auto-refresh every 5 minutes
  setInterval(() => fetchDataAndUpdateCharts(nodeSelect.value, timeSelect.value), 5*60*1000);
});
