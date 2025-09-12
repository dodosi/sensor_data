// Handles data fetching + map initialization

// Initialize Leaflet map and load markers from API
export async function initMap(onLocationClick) {
  const map = L.map('map').setView([0, 0], 2); // start zoomed out
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  try {
    // Fetch real locations from backend
    const res = await fetch('api/get_locations.php');
    const locations = await res.json();

    const bounds = [];

    locations.forEach(loc => {
      if (!loc.latitude || !loc.longitude) return;

      const marker = L.marker([loc.latitude, loc.longitude]).addTo(map);
      marker.bindPopup(loc.location_name);
      marker.on('click', () => {
        if (onLocationClick) onLocationClick(loc.id, loc.location_name);
      });

      bounds.push([loc.latitude, loc.longitude]);
    });

    if (bounds.length > 0) {
      map.fitBounds(bounds);
    }

    return locations; // return to dashboard.js

  } catch (err) {
    console.error("Error loading locations for map:", err);
    return [];
  }
}

// 🔹 Helper: Render a responsive Plotly chart
function renderResponsiveChart(divId, traces, title) {
  const layout = {
    title,
    autosize: true,
    margin: { t: 40, l: 50, r: 30, b: 100 },
    xaxis: { 
      automargin: true , 
      rangeslider: {
        visible: true,
        bgcolor: "rgba(0, 120, 255, 0.15)", // light blue background
        bordercolor: "rgba(0,0,0,0.5)",
        thickness: 0.05    ,                // 15% of plot height
        thicknessmode: 'pixels',
    },},
    yaxis: { automargin: true },
    annotations: [{
        xref: "paper",
        yref: "paper",
        x: 1,
        y: -0.15,
        xanchor: "right",
        text: "⬅️ Drag to zoom",
        showarrow: true,
      }],
    height: null,
    width: null
  };
  const config = { responsive: true,scrollZoom: true, displayModeBar: true };
  Plotly.react(divId, traces, layout, config);
}
function getChartLayout(title) {
  return {
    title,
    margin: { t: 40, l: 50, r: 30, b: 80 }, // extra bottom margin for text
    xaxis: {
      automargin: true,
      rangeslider: { visible: true }, // keep rangeslider
      type: 'date'
    },
    yaxis: { automargin: true },
    annotations: [
      {
        text: "Scroll timeline →",
        x: 0.5,
        y: -0.3,          // position under the chart
        xref: "paper",
        yref: "paper",
        showarrow: false,
        font: { size: 12, color: "gray" }
      }
    ]
  };
}

// Fetch data & call charts update
export async function fetchDataAndUpdateCharts2(nodeId, timeRange) {
  try {
    console.log("Fetching data for:", nodeId, timeRange);

    // Hit your API for data
    const res = await fetch(
      `api/get_data.php?node_id=${encodeURIComponent(nodeId)}&time_range=${encodeURIComponent(timeRange)}`
    );
    const data = await res.json();
    console.log("Data received:", data);

    if (!Array.isArray(data) || data.length === 0) {
      console.warn("No data returned for selected node/time.");
      ['temperatureChart','humidityChart','pressureChart','rainChart'].forEach(divId => {
        renderResponsiveChart(divId, ["Choose"], 'No data');
      });
      return;
    }

    const parsedData = data.map(d => JSON.parse(d.data));
    const labels = data.map(d => d.timestamp);

    // Temperature
    renderResponsiveChart('temperatureChart', [
      { x: labels, y: parsedData.map(d => d.temperature.aht20[0]), mode: 'lines', name: 'AHT20' },
      { x: labels, y: parsedData.map(d => d.temperature.sht31[0]), mode: 'lines', name: 'SHT31' },
      { x: labels, y: parsedData.map(d => d.temperature.bme280[0]), mode: 'lines', name: 'BME280' },
      { x: labels, y: parsedData.map(d => d.temperature.htu21[0]), mode: 'lines', name: 'HTU21' }
    ], 'Temperature (°C)');

    // Humidity
    renderResponsiveChart('humidityChart', [
      { x: labels, y: parsedData.map(d => d.humidity.aht20[0]), mode: 'lines', name: 'AHT20' },
      { x: labels, y: parsedData.map(d => d.humidity.sht31[0]), mode: 'lines', name: 'SHT31' },
      { x: labels, y: parsedData.map(d => d.humidity.bme280[0]), mode: 'lines', name: 'BME280' },
      { x: labels, y: parsedData.map(d => d.humidity.htu21[0]), mode: 'lines', name: 'HTU21' }
    ], 'Humidity (%)');

    // Pressure
    renderResponsiveChart('pressureChart', [
      { x: labels, y: parsedData.map(d => d.pressure[0]), mode: 'lines', name: 'Pressure' }
    ], 'Pressure (hPa)');

    // Rain
    renderResponsiveChart('rainChart', [
      { x: labels, y: parsedData.map(d => d.rain.intensity), mode: 'lines', name: 'Intensity' },
      { x: labels, y: parsedData.map(d => d.rain.volume), mode: 'lines', name: 'Volume' }
    ], 'Rainfall (mm)');

  } catch (err) {
    console.error("Error fetching charts data:", err);
  }
}

/**
 * Helper to render a Plotly chart
 * @param {string} divId - chart div
 * @param {Array} traces - data traces
 * @param {string} title - chart title
 */
function renderChart(divId, traces, title = "") {
  if (!traces || traces.length === 0) {
    // No data: show big centered text
    const layout = {
      xaxis: { visible: false },
      yaxis: { visible: false },
      annotations: [
        {
          text: "No data found",
          xref: "paper",
          yref: "paper",
          x: 0.5,
          y: 0.5,
          showarrow: false,
          font: { size: 36, color: "gray" },
          align: "center"
        }
      ],
      margin: { t: 40, r: 20, l: 50, b: 50 }
    };
    Plotly.react(divId, [], layout);
  } else {
    // Data exists: normal chart
    const layout = {
      title: { text: title, font: { size: 18 }, x: 0.5 },
      xaxis: { title: "Time", automargin: true, rangeslider: { visible: false } },
      yaxis: { title: "Value", automargin: true },
      margin: { t: 60, r: 20, l: 50, b: 50 }
    };
    const config = { responsive: true };
    Plotly.react(divId, traces, layout, config);
  }
}

/**
 * Fetch data from API and render all charts
 * @param {string|number} nodeId 
 * @param {string} timeRange 
 */
export async function fetchDataAndUpdateCharts(nodeId, timeRange) {
  if (!nodeId || !timeRange) return;

  try {
    const res = await fetch(`api/get_data.php?node_id=${encodeURIComponent(nodeId)}&time_range=${encodeURIComponent(timeRange)}`);
    const data = await res.json();

    if (!Array.isArray(data) || data.length === 0) {
      // Render "No data found" for all charts
      ["temperatureChart", "humidityChart", "pressureChart", "rainChart"].forEach(divId => {
        renderChart(divId, [], "");
      });
      console.warn("No data available for selected node/time.");
      return;
    }

    const parsedData = data.map(d => JSON.parse(d.data));
    const labels = data.map(d => d.timestamp);

    // Temperature
    const tempTraces = [
      { x: labels, y: parsedData.map(d => d.temperature.aht20[0]), mode: 'lines', name: 'AHT20' },
      { x: labels, y: parsedData.map(d => d.temperature.sht31[0]), mode: 'lines', name: 'SHT31' },
      { x: labels, y: parsedData.map(d => d.temperature.bme280[0]), mode: 'lines', name: 'BME280' },
      { x: labels, y: parsedData.map(d => d.temperature.htu21[0]), mode: 'lines', name: 'HTU21' }
    ];
    renderChart("temperatureChart", tempTraces, "Temperature (°C)");

    // Humidity
    const humTraces = [
      { x: labels, y: parsedData.map(d => d.humidity.aht20[0]), mode: 'lines', name: 'AHT20' },
      { x: labels, y: parsedData.map(d => d.humidity.sht31[0]), mode: 'lines', name: 'SHT31' },
      { x: labels, y: parsedData.map(d => d.humidity.bme280[0]), mode: 'lines', name: 'BME280' },
      { x: labels, y: parsedData.map(d => d.humidity.htu21[0]), mode: 'lines', name: 'HTU21' }
    ];
    renderChart("humidityChart", humTraces, "Humidity (%)");

    // Pressure
    const pressTraces = [
      { x: labels, y: parsedData.map(d => d.pressure[0]), mode: 'lines', name: 'Pressure' }
    ];
    renderChart("pressureChart", pressTraces, "Pressure (hPa)");

    // Rain
    const rainTraces = [
      { x: labels, y: parsedData.map(d => d.rain.intensity), mode: 'lines', name: 'Intensity' },
      { x: labels, y: parsedData.map(d => d.rain.volume), mode: 'lines', name: 'Volume' }
    ];
    renderChart("rainChart", rainTraces, "Rainfall (mm)");

  } catch (err) {
    console.error("Error fetching charts data:", err);
    // Clear charts on error
    ["temperatureChart", "humidityChart", "pressureChart", "rainChart"].forEach(divId => {
      renderChart(divId, [], "");
    });
  }
}
