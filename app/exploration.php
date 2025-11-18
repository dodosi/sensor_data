<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Sensor Explorer</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    #map {
      height: 90vh;
      width: 100%;
    }
  </style>
</head>
<body>
  <!-- Navigation Bar -->
  <nav class="navbar navbar-expand-lg navbar-dark bg-primary">
    <div class="container-fluid">
      <a class="navbar-brand" href="index.html">Sensor Dashboard</a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="navbarNav">
        <ul class="navbar-nav ms-auto">
           <li class="nav-item"><a class="nav-link" href="home.html">Home</a></li>
          <li class="nav-item"><a class="nav-link" href="about.html">About</a></li>
          <li class="nav-item"><a class="nav-link" href="team.html">Team</a></li>
          <li class="nav-item"><a class="nav-link" href="view_1.php">View Data</a></li>
          <li class="nav-item"><a class="nav-link"  href="request-data.html">Request Data</a></li>
          <li class="nav-item"><a class="nav-link active" href="explorer.html">Explorer</a></li>
        </ul>
      </div>
    </div>
  </nav>

  <div class="container mt-4">
    <h2 class="text-center mb-4 text-dark">Sensor Explorer</h2>
    <div id="map"></div>
  </div>

  <!-- Leaflet JS and Map Init -->
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    const map = L.map('map').setView([-1.95, 30.06], 7); // Kigali center

    // Add OpenStreetMap tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: 'Map data © <a href="https://openstreetmap.org">OpenStreetMap</a> contributors'
    }).addTo(map);

    const sensors = [
      { name: "ENV_001", lat: -1.9536, lng: 30.0605 },
      { name: "ENV_002", lat: -1.9441, lng: 30.0619 },
      { name: "UR_KGL", lat: -1.9457, lng: 30.0587 },
      { name: "CMU", lat: -1.9463, lng: 30.0640 },
      { name: "MAKERERE_A", lat: 0.3399, lng: 32.5825 }
    ];

    sensors.forEach(sensor => {
      L.marker([sensor.lat, sensor.lng])
        .addTo(map)
        .bindPopup(`<b>${sensor.name}</b>`);
    });
  </script>

  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
