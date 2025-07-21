document.getElementById('filterBtn').addEventListener('click', () => {
  const locationId = document.getElementById('locationSelect').value;
  const nodeId = document.getElementById('nodeSelect').value;
  const timeRange = document.getElementById('timeRangeSelect').value;

  const url = `get_filtered_readings.php?location_id=${locationId}&node_id=${nodeId}&range=${timeRange}`;
  fetch(url)
    .then(res => res.json())
    .then(data => {
      console.log(data);
      // Call your function to display data
      displaySensorData(data);
    })
    .catch(err => console.error("Error fetching filtered data:", err));
});
