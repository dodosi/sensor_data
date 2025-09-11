let temperatureChart, humidityChart, pressureChart, rainChart;

// 1️⃣ Utility function
function createOrUpdateChart(chartVar, canvasId, labels, datasets, options = {}) {
  if (chartVar) {
    chartVar.data.labels = labels;
    chartVar.data.datasets = datasets;
    chartVar.update();
    return chartVar;
  }
  return new Chart(document.getElementById(canvasId), {
    type: 'line',
    data: { labels, datasets },
    options: { responsive: true, ...options }
  });
}

// 2️⃣ Function to update all charts
function updateCharts(labels, parsedData) {
  // Temperature
  temperatureChart = createOrUpdateChart(
    temperatureChart,
    'temperatureChart',
    labels,
    [
      { label: 'AHT20', data: parsedData.map(d => d.temperature.aht20[0]), borderColor: 'red', borderWidth: 1 },
      { label: 'SHT31', data: parsedData.map(d => d.temperature.sht31[0]), borderColor: 'green', borderWidth: 1 },
      { label: 'BME280', data: parsedData.map(d => d.temperature.bme280[0]), borderColor: 'blue', borderWidth: 1 },
      { label: 'HTU21', data: parsedData.map(d => d.temperature.htu21[0]), borderColor: 'orange', borderWidth: 1 }
    ]
  );

  // Humidity
  humidityChart = createOrUpdateChart(
    humidityChart,
    'humidityChart',
    labels,
    [
      { label: 'AHT20', data: parsedData.map(d => d.humidity.aht20[0]), borderColor: 'red', borderWidth: 1 },
      { label: 'SHT31', data: parsedData.map(d => d.humidity.sht31[0]), borderColor: 'green', borderWidth: 1 },
      { label: 'BME280', data: parsedData.map(d => d.humidity.bme280[0]), borderColor: 'blue', borderWidth: 1 },
      { label: 'HTU21', data: parsedData.map(d => d.humidity.htu21[0]), borderColor: 'orange', borderWidth: 1 }
    ]
  );

  // Pressure
  pressureChart = createOrUpdateChart(
    pressureChart,
    'pressureChart',
    labels,
    [{ label: 'Pressure', data: parsedData.map(d => d.pressure[0]), borderColor: 'purple', borderWidth: 1 }]
  );

  // Rain
  rainChart = createOrUpdateChart(
    rainChart,
    'rainChart',
    labels,
    [
      { label: 'Rain Intensity', data: parsedData.map(d => d.rain.intensity), borderColor: 'navy', borderWidth: 1 },
      { label: 'Rain Volume', data: parsedData.map(d => d.rain.volume), borderColor: 'teal', borderWidth: 1 }
    ]
  );
}

// 3️⃣ Main exported function
export async function fetchDataAndUpdateCharts(nodeId, timeRange) {
  if (!nodeId || !timeRange) return;

  try {
    const res = await fetch(`http://localhost/sensor_data/api/get_data.php?node_id=${nodeId}&time_range=${timeRange}`);
    const data = await res.json();

    let labels = [];
    let parsedData = [];

    if (Array.isArray(data) && data.length > 0) {
      labels = data.map(d => d.timestamp);
      parsedData = data.map(d => JSON.parse(d.data));
    } else {
      console.warn('No data received for charts.');
      parsedData = [{
        temperature: { aht20: [null], sht31: [null], bme280: [null], htu21: [null] },
        humidity: { aht20: [null], sht31: [null], bme280: [null], htu21: [null] },
        pressure: [null],
        rain: { intensity: [null], volume: [null] }
      }];
      labels = ['No data'];
    }

    updateCharts(labels, parsedData); // ✅ Must be defined above

  } catch (err) {
    console.error('Error fetching data:', err);
  }
}
