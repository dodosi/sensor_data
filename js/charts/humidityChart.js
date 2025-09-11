let humidityChart;

export function updateHumidityChart(labels, parsedData) {
  const series = {
    aht20: parsedData.map(d => d.humidity.aht20[0]),
    sht31: parsedData.map(d => d.humidity.sht31[0]),
    bme280: parsedData.map(d => d.humidity.bme280[0]),
    htu21: parsedData.map(d => d.humidity.htu21[0])
  };

  const datasets = [
    { label: 'AHT20', data: series.aht20, borderColor: 'red', borderWidth: 1 },
    { label: 'SHT31', data: series.sht31, borderColor: 'green', borderWidth: 1 },
    { label: 'BME280', data: series.bme280, borderColor: 'blue', borderWidth: 1 },
    { label: 'HTU21', data: series.htu21, borderColor: 'orange', borderWidth: 1 }
  ];

  if (humidityChart) {
    humidityChart.data.labels = labels;
    humidityChart.data.datasets = datasets;
    humidityChart.update();
  } else {
    humidityChart = new Chart(document.getElementById('humidityChart'), {
      type: 'line',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        scales: { x: { ticks: { autoSkip: true, maxTicksLimit: 20, maxRotation: 45 } } },
        plugins: {
          legend: { position: 'top' },
          title: { display: true, text: 'Humidity Measurements' }
        }
      }
    });
  }
}
