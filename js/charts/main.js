import { fetchDataAndUpdateCharts } from './fetchData.js';
import { loadNodeOptions } from './loadNodeOptions.js';

document.addEventListener('DOMContentLoaded', async () => {
  const nodeSelect = document.getElementById('nodeSelect');
  const timeSelect = document.getElementById('timeSelect');

  // Load nodes first
  await loadNodeOptions();

  // Set default selections if empty
  if (!nodeSelect.value && nodeSelect.options.length > 0) {
    nodeSelect.value = nodeSelect.options[0].value;
  }
  if (!timeSelect.value) {
    timeSelect.value = 'hourly';
  }

  // Fetch initial data
  fetchDataAndUpdateCharts(nodeSelect.value, timeSelect.value);

  // Event listeners
  nodeSelect.addEventListener('change', () => {
    if (nodeSelect.value) {
      fetchDataAndUpdateCharts(nodeSelect.value, timeSelect.value);
    }
  });

  timeSelect.addEventListener('change', () => {
    if (timeSelect.value) {
      fetchDataAndUpdateCharts(nodeSelect.value, timeSelect.value);
    }
  });

  // Auto-refresh
  setInterval(() => {
    if (nodeSelect.value && timeSelect.value) {
      fetchDataAndUpdateCharts(nodeSelect.value, timeSelect.value);
    }
  }, 60000 * 5);
});
