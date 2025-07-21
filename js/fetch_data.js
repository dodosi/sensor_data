function loadLocationOptions() {
  fetch('get_locations.php') // Replace with your actual data source
    .then(response => response.json())
    .then(data => {
      const locationSelect = document.getElementById('locationSelect');
      locationSelect.innerHTML = ''; // Clear existing options
      
      data.forEach(location => {
        const option = document.createElement('option');
        option.value = location.id;
        option.textContent = location.location_name; // <-- Make sure `name` exists
        locationSelect.appendChild(option);
      });
    })
    .catch(error => console.error('Error loading locations:', error));
}


async function loadNodeOptionsByLocation(location) {
  try {
    const response = await fetch(`getNodesByLocation.php?location_id=${encodeURIComponent(location)}`);
    const nodes = await response.json();
    const nodeSelect = document.getElementById('nodeSelect');
    nodeSelect.innerHTML = '<option value="">-- Select Node --</option>';

    nodes.forEach(node => {
      const option = document.createElement('option');
      option.value = node;
      option.textContent = node;
      nodeSelect.appendChild(option);
    });

  } catch (err) {
    console.error("Error loading nodes by location:", err);
  }
}
