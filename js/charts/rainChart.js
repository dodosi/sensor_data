let rainChart;

export function updateRainChart(labels, parsedData) {
  const rainIntensity = parsedData.map(d => d.rain.intensity);
  const rainVolume = parsedData.map(d => d.rain.volume);

  if (rainChart) {
    rainChart.data.labels = labels;
    rainChart.data.datasets[0].data = rainIntensity;
    rainChart.data.datasets[1].data = rainVolume;
    rainChart.update();
  } else {
    rainChart = new Chart(document.getElementById('rainChart'), {
      type: 'line',
      data: {
        labels,
        datasets: [
          { label: 'Rain Intensity (mm/h)', data: rainIntensity, borderColor: 'navy', borderWidth: 1 },
          { label: 'Rain Volume (mm)', data: rainVolume, borderColor: 'teal', borderWidth: 1 }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'top' },
          title: { display: true, text: 'Rainfall Over Time' }
        }
      }
    });
  }
}
