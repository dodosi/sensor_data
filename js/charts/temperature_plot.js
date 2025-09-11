let temperatureChartData = [];

export async function fetchTemperatureData(nodeId, timeRange) {
  if (!nodeId || !timeRange) return;

  try {
    const res = await fetch(`api/get_data.php?node_id=${encodeURIComponent(nodeId)}&time_range=${encodeURIComponent(timeRange)}`);
    const data = await res.json();

    if (!Array.isArray(data) || data.length === 0) {
      console.warn("No temperature data available");
      Plotly.newPlot('temperatureChart', [{ x: ['No data'], y: [0], type: 'scatter', mode: 'lines+markers', name: 'Temperature' }]);
      return;
    }

    const parsedData = data.map(d => JSON.parse(d.data));
    const timestamps = data.map(d => d.timestamp);

    // 4 sensors
    const traces = [
      { x: timestamps, y: parsedData.map(d => d.temperature.aht20[0]), mode: 'lines', name: 'AHT20', line: { color: 'red' } },
      { x: timestamps, y: parsedData.map(d => d.temperature.sht31[0]), mode: 'lines', name: 'SHT31', line: { color: 'green' } },
      { x: timestamps, y: parsedData.map(d => d.temperature.bme280[0]), mode: 'lines', name: 'BME280', line: { color: 'blue' } },
      { x: timestamps, y: parsedData.map(d => d.temperature.htu21[0]), mode: 'lines', name: 'HTU21', line: { color: 'orange' } }
    ];

    Plotly.newPlot('temperatureChart', traces, {
      title: 'Temperature Over Time',
      xaxis: { title: 'Timestamp', rangeslider: { visible: true } },
      yaxis: { title: '°C' },
      margin: { t: 50 }
    }, { responsive: true });

  } catch (err) {
    console.error("Error fetching temperature data:", err);
  }
}
