<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Sensor Data Visualization</title>
  <link rel="stylesheet" href="css/chart.css"/>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet"/>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <script src="js/fetch_data.js"></script>
  <script type="module" src="/charts/main.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/chartjs-plugin-zoom@2.0.1/dist/chartjs-plugin-zoom.min.js"></script>
</head>
<body>
  <!-- Navigation Bar -->
<nav class="navbar navbar-expand-lg navbar-dark bg-primary">
    <div class="container">
      <a class="navbar-brand" href="index.html">Sensor Portal</a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="navbarNav">
        <ul class="navbar-nav ms-auto">
          <li class="nav-item"><a class="nav-link" href="index.html">Home</a></li>
          <li class="nav-item"><a class="nav-link" href="about.html">About</a></li>
          <li class="nav-item"><a class="nav-link" href="team.html">Team</a></li>
          <li class="nav-item dropdown">
                <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">Data</a>
                <ul class="dropdown-menu">
                    <li><a class="dropdown-item" href="view_1.php">View Data</a></li>
                    <li><a class="dropdown-item" href="request-data.html">Request Data</a></li>
                </ul>
                </li>
            <li class="nav-item"><a class="nav-link" href="exploration.html">Explorer</a></li>

        </ul>
      </div>
    </div>
  </nav>
<button id="resetZoom" class="btn btn-secondary">Reset Zoom</button>
  <!-- Filters -->
  <div class="container mt-4">
    <div class="row align-items-center mb-4">
      <div class="col-md-4 mb-2">
        <label for="nodeSelect" class="form-label fw-bold">Select Node</label>
        <select id="nodeSelect" class="form-select">
        </select>
      </div>
           
      <div class="col-md-4 mb-2">
        <label for="timeSelect" class="form-label fw-bold">Select time</label>
        <select id="timeSelect" class="form-select">
          <option value="all">All</option>
          <option value="hourly">Last Hour</option>
          <option value="weekly">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>          
        </select>
      </div>
      <h2 id="locationTitle">Node Location: </h2>
    </div>

    <!-- Temperature Chart -->
    <div class="card mb-5">
      <div class="card-body">
        <h5 class="card-title">Temperature</h5>
         <div class="chart-wrapper">
           <canvas id="temperatureChart"></canvas>
         </div>
      </div>
    </div>

    <!-- Humidity Chart -->
    <div class="card mb-5">
      <div class="card-body">
         <h5 class="card-title">Humidity</h5>
         <div class="chart-wrapper">
           <canvas id="humidityChart"></canvas>
        </div>
      </div>
    </div>
    <div class="card mb-5">
        <div class="card-body">
            <h5 class="card-title">Pressure</h5>
            <div class="chart-wrapper">
              <canvas id="pressureChart"></canvas>
            </div>
        </div>
    </div>

    <!-- Rain Chart -->
    <div class="card mb-5">
        <div class="card-body">
            <h5 class="card-title">Rain Intensity & Volume</h5>
            <canvas id="rainChart"></canvas>
        </div>
    </div>

  </div>

  <!-- Scripts -->
  <script>
   document.addEventListener('DOMContentLoaded', () => {
    //loadLocationOptions(); // Populate locations
    loadNodeOptions();
    // When a location is selected, load nodes
    document.getElementById("nodeSelect").addEventListener("change", function () {
      const selectedNodeId = this.value;
      if (selectedNodeId) {
        //loadNodeOptionsByLocation(selectedLocationId);
        loadLocationsByNode(selectedNodeId)
        console.log(`Location changed to: ${selectedNodeId}`);
      }
    });
    document.getElementById("timeSelect").addEventListener("change", function () {
      const selectedTimeId = this.value;
      if (selectedTimeId ) {
        //loadNodeOptionsByLocation(selectedLocationId);
       fetchDataAndUpdateCharts(nodeSelect.value, selectedTimeId);
        console.log(`Fetching Based On: ${selectedTimeId}`);
      }
    });

  });
    
   let temperatureChart, humidityChart, pressureChart, rainChart;


    async function fetchDataAndUpdateCharts(nodeId,timeRange) {
      try {
         const response = await fetch(`api/get_data.php?node_id=${encodeURIComponent(nodeId)}&time_range=${encodeURIComponent(timeRange)}`);
         const data = await response.json();
         console.log("API:", `api/get_data.php?node_id=${encodeURIComponent(nodeId)}&time_range=${encodeURIComponent(timeRange)}`);
         console.log("Fetched data:", data);

        const parsedData = data.map(row => JSON.parse(row.data));

        const labels = data.map(row => row.timestamp);

        const temperatureSeries = {
        aht20: parsedData.map(d => d.temperature.aht20[0]),
        sht31: parsedData.map(d => d.temperature.sht31[0]),
        bme280: parsedData.map(d => d.temperature.bme280[0]),
        htu21: parsedData.map(d => d.temperature.htu21[0])
        };

        if (temperatureChart) {
            temperatureChart.data.labels = labels;
            temperatureChart.data.datasets = [
                { label: 'AHT20', data: temperatureSeries.aht20, borderColor: 'red', borderWidth: 1 },
                { label: 'SHT31', data: temperatureSeries.sht31, borderColor: 'green', borderWidth: 1 },
                { label: 'BME280', data: temperatureSeries.bme280, borderColor: 'blue', borderWidth: 1 },
                { label: 'HTU21', data: temperatureSeries.htu21, borderColor: 'orange', borderWidth: 1 }
            ];
            temperatureChart.update();
            } else {
            temperatureChart = new Chart(document.getElementById('temperatureChart'), {
                type: 'line',
                data: {
                labels,
                datasets: [
                    { label: 'AHT20', data: temperatureSeries.aht20, borderColor: 'red', borderWidth: 1 },
                    { label: 'SHT31', data: temperatureSeries.sht31, borderColor: 'green', borderWidth: 1 },
                    { label: 'BME280', data: temperatureSeries.bme280, borderColor: 'blue', borderWidth: 1 },
                    { label: 'HTU21', data: temperatureSeries.htu21, borderColor: 'orange', borderWidth: 1 }
                ]
                },  
           options: {
                   responsive: false,
                   maintainAspectRatio: false,
                   interaction: { mode: 'index', intersect: false },
                  plugins: {
                    legend: { position: 'top' },
                    title: { display: true, text: 'Humidity Measurements' },
                    zoom: {
                      pan: {
                        enabled: true,
                        mode: 'x',
                        modifierKey: null   // drag without shift/ctrl
                      },
                      zoom: {
                        wheel: { enabled: true },
                        pinch: { enabled: true },
                        mode: 'x'
                      }
                    }
                  },
                  scales: {
                    x: { ticks: { autoSkip: true, maxRotation: 45 } }
                  }
                }

      });
    }
const humiditySeries = {
  aht20: parsedData.map(d => d.humidity.aht20[0]),
  sht31: parsedData.map(d => d.humidity.sht31[0]),
  bme280: parsedData.map(d => d.humidity.bme280[0]),
  htu21: parsedData.map(d => d.humidity.htu21[0])
};

if (humidityChart) {
  humidityChart.data.labels = labels;
  humidityChart.data.datasets = [
    { label: 'AHT20', data: humiditySeries.aht20, borderColor: 'red', borderWidth: 1 },
    { label: 'SHT31', data: humiditySeries.sht31, borderColor: 'green', borderWidth: 1 },
    { label: 'BME280', data: humiditySeries.bme280, borderColor: 'blue', borderWidth: 1 },
    { label: 'HTU21', data: humiditySeries.htu21, borderColor: 'orange', borderWidth: 1 }
  ];
  humidityChart.update();
} else {
  humidityChart = new Chart(document.getElementById('humidityChart'), {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label: 'AHT20', data: humiditySeries.aht20, borderColor: 'red', borderWidth: 1 },
        { label: 'SHT31', data: humiditySeries.sht31, borderColor: 'green', borderWidth: 1 },
        { label: 'BME280', data: humiditySeries.bme280, borderColor: 'blue', borderWidth: 1 },
        { label: 'HTU21', data: humiditySeries.htu21, borderColor: 'orange', borderWidth: 1 }
      ]
    },
    options: {
         responsive: true,
         maintainAspectRatio: false,
         interaction: {
            mode: 'index',
            intersect: false
         },
          scales: {
                x: {
                  ticks: {
                    autoSkip: true,    // don't hide labels automatically
                    maxTicksLimit: 20,
                    maxRotation: 45,
                    // minRotation: 45
                  }
                }
              },
        plugins: {
            legend: {
            position: 'top'
            },
            title: {
            display: true,
            text: 'Sensor Measurements'
            }
        }
    }
  });
}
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
      datasets: [
        { label: 'Pressure (hPa)', data: pressureData, borderColor: 'purple', borderWidth: 1 }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'top' },
        title: {
          display: true,
          text: 'Pressure Over Time'
        }
      }
    }
  });
}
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
        title: {
          display: true,
          text: 'Rainfall Over Time'
        }
      }
    }
  });
}


      } catch (err) {
        console.error("Error fetching data:", err);
      }
    }

    const nodeSelect = document.getElementById('nodeSelect');
    const refreshButton = document.getElementById('refreshButton');

    // refreshButton.addEventListener('click', () => {
    //   fetchDataAndUpdateCharts(nodeSelect.value);
    // });

    // Load initial data
    fetchDataAndUpdateCharts(nodeSelect.value);

    // Auto-refresh every minute
    setInterval(() => {
      fetchDataAndUpdateCharts(nodeSelect.value);
    }, 60000*5);
   
// Call the function to load options


  </script>
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
