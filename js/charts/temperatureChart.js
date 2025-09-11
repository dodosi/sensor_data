let temperatureChart; // reference for Plotly chart

// Utility to create or update the temperature chart
function createOrUpdateTemperatureChart(labels, datasets) {
  const traces = datasets.map(ds => ({
    x: labels,
    y: ds.data,
    mode: "lines",
    name: ds.label,
    line: { color: ds.borderColor, width: ds.borderWidth }
  }));

  // Layout with custom x-axis tick skipping
  const layout = {
    title: "Temperature Over Time",
    xaxis: {
      tickangle: -45,
      tickmode: "array",
      tickvals: (() => {
        const maxXLabels = 15;
        const step = Math.ceil(labels.length / maxXLabels);
        return labels.map((_, i) => i).filter(i => i % step === 0 || i === 0 || i === labels.length - 1);
      })(),
      ticktext: (() => {
        const maxXLabels = 15;
        const step = Math.ceil(labels.length / maxXLabels);
        return labels.filter((_, i) => i % step === 0 || i === 0 || i === labels.length - 1);
      })()
    },
    yaxis: { title: "°C" },
    margin: { t: 40, l: 60, r: 20, b: 80 }
  };

  const config = { responsive: true, scrollZoom: true };

  if (temperatureChart) {
    Plotly.react("temperatureChart", traces, layout, config);
  } else {
    Plotly.newPlot("temperatureChart", traces, layout, config).then(chart => {
      temperatureChart = chart;
    });
  }
}

// Fetch temperature data and update chart
export async function fetchTemperatureChart(nodeId, timeRange) {
  if (!nodeId || !timeRange) return;

  try {
    const res = await fetch(`http://localhost/sensor_data/api/get_data.php?node_id=${nodeId}&time_range=${timeRange}`);
    const data = await res.json();

    if (!Array.isArray(data) || data.length === 0) {
      console.warn("No data for temperature chart");
      createOrUpdateTemperatureChart(["No data"], [
        { label: "Temperature", data: [null], borderColor: "red", borderWidth: 1 }
      ]);
      return;
    }

    // Parse data safely
    const parsedData = data.map(d => {
      try {
        return JSON.parse(d.data);
      } catch {
        return { temperature: { aht20: [null], sht31: [null], bme280: [null], htu21: [null] } };
      }
    });

    const labels = data.map(d => d.timestamp || "Unknown");

    const datasets = [
      { label: "AHT20", data: parsedData.map(d => d.temperature.aht20[0]), borderColor: "red", borderWidth: 1 },
      { label: "SHT31", data: parsedData.map(d => d.temperature.sht31[0]), borderColor: "green", borderWidth: 1 },
      { label: "BME280", data: parsedData.map(d => d.temperature.bme280[0]), borderColor: "blue", borderWidth: 1 },
      { label: "HTU21", data: parsedData.map(d => d.temperature.htu21[0]), borderColor: "orange", borderWidth: 1 }
    ];

    createOrUpdateTemperatureChart(labels, datasets);

  } catch (err) {
    console.error("Error fetching temperature data:", err);
    createOrUpdateTemperatureChart(["Error"], [
      { label: "Temperature", data: [null], borderColor: "red", borderWidth: 1 }
    ]);
  }
}

// Optional: reset zoom
export function resetTemperatureZoom() {
  if (temperatureChart) {
    Plotly.relayout("temperatureChart", {
      "xaxis.autorange": true,
      "yaxis.autorange": true
    });
  }
}
