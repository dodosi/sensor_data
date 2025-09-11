// Load locations into a <select> by ID
export async function loadLocationOptions() {
  try {
    const res = await fetch('api/get_locations.php');
    const data = await res.json();
    const locationSelect = document.getElementById('locationSelect');
    locationSelect.innerHTML = '';

    data.forEach(location => {
      const option = document.createElement('option');
      option.value = location.id;
      option.textContent = location.location_name;
      locationSelect.appendChild(option);
    });
  } catch (err) {
    console.error('Error loading locations:', err);
  }
}

// Load nodes by location
export async function loadNodeOptionsByLocation(locationId) {
  try {
    const res = await fetch(`api/getNodesByLocation.php?location_id=${encodeURIComponent(locationId)}`);
    const nodes = await res.json();
    const nodeSelect = document.getElementById('nodeSelect');
    nodeSelect.innerHTML = '<option value="">-- Select Node --</option>';

    nodes.forEach(node => {
      const option = document.createElement('option');
      option.value = node;
      option.textContent = node;
      nodeSelect.appendChild(option);
    });
  } catch (err) {
    console.error('Error loading nodes by location:', err);
  }
}

// Get the location name(s) for a given node
export async function loadLocationsByNode(nodeId) {
  try {
    const res = await fetch(`api/getLocationsByNode.php?node_id=${encodeURIComponent(nodeId)}`);
    const locationText = await res.text();
    return locationText; // Return as string
  } catch (err) {
    console.error("Error loading node location:", err);
    return "Unknown";
  }
}

// Load all nodes
export async function loadNodeOptions() {
  try {
    const res = await fetch('api/get_nodes.php');
    const nodes = await res.json();
    const nodeSelect = document.getElementById('nodeSelect');
    nodeSelect.innerHTML = '';

    nodes.forEach(node => {
      const option = document.createElement('option');
      option.value = node.name;
      option.textContent = node.name_display;
      nodeSelect.appendChild(option);
    });
  } catch (err) {
    console.error("Error loading node options:", err);
  }
}
