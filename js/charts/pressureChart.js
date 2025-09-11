let pressureChart;

export function updatePressureChart(labels, parsedData) {
  const pressureData = parsedData.map(d => d.pressure[0]);

  if (pressureChart) {
    pressureChart.data.labels = labels;
    pressureChart.data.datasets[0].data = pressureData;
    pressureChart.update();
  } else {
    pressureChart = new Chart(document.getElementById('pressureChart'), {
      type: 'line',
      data: {
        labels,
        datasets: [{ label: 'Pressure (hPa)', data: pressureData, borderColor: 'purple', borderWidth: 1 }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'top' },
          title: { display: true, text: 'Pressure Over Time' }
        }
      }
    });
  }
}
