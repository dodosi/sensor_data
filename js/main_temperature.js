import { loadNodeOptions, loadLocationsByNode } from './fetch_data.js';

let temperatureChart;

// Utility to create/update Plotly chart
function createOrUpdatePlot(divId, traces, layout = {}) {
  const defaultLayout = {
    margin: { t: 40, r: 20, l: 50, b: 50 },
    xaxis: { title: 'Time' },
    yaxis: { title: 'Temperature (°C)' },
    showlegend: true
  };
  Plotly.react(divId, traces, { ...defaultLayout, ...layout }, { responsive: true });
}

// Fetch temperature data and update chart
async function fetchTemperatureChart(nodeId, timeRange) {
  if (!nodeId || !timeRange) return;

  try {
    const res = await fetch(`api/get_data.php?node_id=${encodeURIComponent(nodeId)}&time_range=${encodeURIComponent(timeRange)}`);
    const data = await res.json();

    if (!Array.isArray(data) || data.length === 0) {
      console.warn('No temperature data available');
      createOrUpdatePlot('temperatureChart', [{ x: ['No data'], y: [0], mode: 'lines', name: 'Temperature' }]);
      return;
    }

    const labels = data.map(d => d.timestamp);
    const parsedData = data.map(d => JSON.parse(d.data));

    const traces = [
      { x: labels, y: parsedData.map(d => d.temperature.aht20[0]), mode: 'lines', type: 'scattergl', name: 'AHT20', line: { color: 'red' } },
      { x: labels, y: parsedData.map(d => d.temperature.sht31[0]), mode: 'lines', type: 'scattergl', name: 'SHT31', line: { color: 'green' } },
      { x: labels, y: parsedData.map(d => d.temperature.bme280[0]), mode: 'lines', type: 'scattergl', name: 'BME280', line: { color: 'blue' } },
      { x: labels, y: parsedData.map(d => d.temperature.htu21[0]), mode: 'lines', type: 'scattergl', name: 'HTU21', line: { color: 'orange' } }
    ];

    createOrUpdatePlot('temperatureChart', traces, { title: 'Temperature Measurements' });

  } catch (err) {
    console.error('Error fetching temperature data:', err);
  }
}

// Initialize dropdowns and event listeners
document.addEventListener('DOMContentLoaded', () => {
  const nodeSelect = document.getElementById('nodeSelect');
  const timeSelect = document.getElementById('timeSelect');
  const locationTitle = document.getElementById('locationTitle');
  const refreshBtn = document.getElementById('refreshBtn');

  // Load nodes dynamically
  loadNodeOptions().then(() => {
    if (nodeSelect.value) {
      loadLocationsByNode(nodeSelect.value).then(location => {
        locationTitle.textContent = `Node Location: ${location}`;
        fetchTemperatureChart(nodeSelect.value, timeSelect.value);
      });
    }
  });

  nodeSelect.addEventListener('change', () => {
    const nodeId = nodeSelect.value;
    loadLocationsByNode(nodeId).then(location => locationTitle.textContent = `Node Location: ${location}`);
    fetchTemperatureChart(nodeId, timeSelect.value);
  });

  timeSelect.addEventListener('change', () => {
    fetchTemperatureChart(nodeSelect.value, timeSelect.value);
  });

  refreshBtn.addEventListener('click', () => {
    fetchTemperatureChart(nodeSelect.value, timeSelect.value);
  });
});
