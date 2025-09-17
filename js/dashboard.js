import { fetchDataAndUpdateCharts, initMap } from './fetch_data.js';

let currentGraph = 'temperature';
let currentNode = null;
let currentLocationName = null;

function showChart(graph) {
  ['temperatureChart','humidityChart','pressureChart','rainChart'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.classList.remove('active');
      if (id === graph + 'Chart') el.classList.add('active');
    }
  });

  document.querySelectorAll('#graphTabs button').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.graph === graph);
  });
  
}

function updateLocationLabel(name) {
  const label = document.getElementById('selectedLocation');
  if (label) label.textContent = name || 'None';
}

document.addEventListener('DOMContentLoaded', async () => {
  // Init map
  const locations = await initMap((locationId, locationName) => {
    currentNode = locationId;
    currentLocationName = locationName;
    updateLocationLabel(locationName);
    fetchDataAndUpdateCharts(currentNode, document.getElementById('timeSelect').value);
  });

  // Default first location
  if (locations && locations.length > 0) {
    currentNode = locations[0].id;
    currentLocationName = locations[0].location_name;
    updateLocationLabel(currentLocationName);
    fetchDataAndUpdateCharts(currentNode, document.getElementById('timeSelect').value);
  }

  // Tab clicks
  document.querySelectorAll('#graphTabs button').forEach(btn => {
    btn.addEventListener('click', () => {
      currentGraph = btn.dataset.graph;
      showChart(currentGraph);
    });
  });

  // Time selection
  const timeSelect = document.getElementById('timeSelect');
  timeSelect.addEventListener('change', () => {
  if (!currentNode) {
      alert("Please select a location first!");
      return;
    }
    fetchDataAndUpdateCharts(currentNode, timeSelect.value);
    //alert("Loaded.....");
  });


  // Reset zoom
  document.getElementById('resetZoom').addEventListener('click', () => {
    ['temperatureChart','humidityChart','pressureChart','rainChart'].forEach(divId => {
      Plotly.relayout(divId, { 'xaxis.autorange': true, 'yaxis.autorange': true });
    });
  });

  // Show default chart
  showChart(currentGraph);
});
