let temperatureChart; // Plotly chart reference (div id)

function updateTemperatureChart(labels, parsedData) {
  const series = {
    aht20: parsedData.map(d => d.temperature.aht20[0]),
    sht31: parsedData.map(d => d.temperature.sht31[0]),
    bme280: parsedData.map(d => d.temperature.bme280[0]),
    htu21: parsedData.map(d => d.temperature.htu21[0])
  };

  // Plotly uses traces instead of datasets
  const traces = [
    { x: labels, y: series.aht20, mode: 'lines', type: 'scattergl', name: 'AHT20', line: { color: 'red' } },
    { x: labels, y: series.sht31, mode: 'lines', type: 'scattergl', name: 'SHT31', line: { color: 'green' } },
    { x: labels, y: series.bme280, mode: 'lines', type: 'scattergl', name: 'BME280', line: { color: 'blue' } },
    { x: labels, y: series.htu21, mode: 'lines', type: 'scattergl', name: 'HTU21', line: { color: 'orange' } }
  ];

  const layout = {
    title: 'Temperature Measurements',
    xaxis: { title: 'Time' },
    yaxis: { title: 'Temperature (°C)' },
    showlegend: true,
    hovermode: 'closest'
  };

  // Plotly.newPlot replaces both Chart.js create & update logic
  Plotly.newPlot('temperatureChart', traces, layout, { responsive: true });
}
