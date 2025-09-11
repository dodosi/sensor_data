let temperatureChart, humidityChart, pressureChart, rainChart;

// 1️⃣ Utility function for Plotly
function createOrUpdatePlot(divId, traces, layout = {}) {
  const defaultLayout = {
    margin: { t: 40, r: 20, l: 50, b: 50 },
    xaxis: { title: 'Time' },
    yaxis: { title: 'Value' },
    showlegend: true
  };

  // Use Plotly.react for efficient updates
  Plotly.react(divId, traces, { ...defaultLayout, ...layout }, { responsive: true });
}

// 2️⃣ Function to update all charts
function updateCharts(labels, parsedData) {
  // Temperature
  const tempTraces = [
    { x: labels, y: parsedData.map(d => d.temperature.aht20[0]), mode: 'lines', type: 'scattergl', name: 'AHT20', line: { color: 'red' } },
    { x: labels, y: parsedData.map(d => d.temperature.sht31[0]), mode: 'lines', type: 'scattergl', name: 'SHT31', line: { color: 'green' } },
    { x: labels, y: parsedData.map(d => d.temperature.bme280[0]), mode: 'lines', type: 'scattergl', name: 'BME280', line: { color: 'blue' } },
    { x: labels, y: parsedData.map(d => d.temperature.htu21[0]), mode: 'lines', type: 'scattergl', name: 'HTU21', line: { color: 'orange' } }
  ];
  createOrUpdatePlot('temperatureChart', tempTraces, { title: 'Temperature Measurements', yaxis: { title: '°C' } });

  // Humidity
  const humidityTraces = [
    { x: labels, y: parsedData.map(d => d.humidity.aht20[0]), mode: 'lines', type: 'scattergl', name: 'AHT20', line: { color: 'red' } },
    { x: labels, y: parsedData.map(d => d.humidity.sht31[0]), mode: 'lines', type: 'scattergl', name: 'SHT31', line: { color: 'green' } },
    { x: labels, y: parsedData.map(d => d.humidity.bme280[0]), mode: 'lines', type: 'scattergl', name: 'BME280', line: { color: 'blue' } },
    { x: labels, y: parsedData.map(d => d.humidity.htu21[0]), mode: 'lines', type: 'scattergl', name: 'HTU21', line: { color: 'orange' } }
  ];
  createOrUpdatePlot('humidityChart', humidityTraces, { title: 'Humidity Measurements', yaxis: { title: '%' } });

  // Pressure
  const pressureTraces = [
    { x: labels, y: parsedData.map(d => d.pressure[0]), mode: 'lines', type: 'scattergl', name: 'Pressure', line: { color: 'purple' } }
  ];
  createOrUpdatePlot('pressureChart', pressureTraces, { title: 'Pressure Measurements', yaxis: { title: 'hPa' } });

  // Rain
  const rainTraces = [
    { x: labels, y: parsedData.map(d => d.rain.intensity), mode: 'lines', type: 'scattergl', name: 'Rain Intensity', line: { color: 'navy' } },
    { x: labels, y: parsedData.map(d => d.rain.volume), mode: 'lines', type: 'scattergl', name: 'Rain Volume', line: { color: 'teal' } }
  ];
  createOrUpdatePlot('rainChart', rainTraces, { title: 'Rain Measurements', yaxis: { title: 'mm' } });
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

    updateCharts(labels, parsedData); // ✅ Plotly update
  } catch (err) {
    console.error('Error fetching data:', err);
  }
}
