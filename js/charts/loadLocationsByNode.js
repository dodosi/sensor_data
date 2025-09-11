export async function loadLocationsByNode(nodeId) {
  const locationSelect = document.getElementById("locationSelect");
  if (!locationSelect) return;

  locationSelect.innerHTML = "";

  try {
    const response = await fetch(`api/get_locations.php?node_id=${encodeURIComponent(nodeId)}`);
    const locations = await response.json();

    locations.forEach(location => {
      const option = document.createElement("option");
      option.value = location.id;
      option.textContent = location.name;
      locationSelect.appendChild(option);
    });

    console.log(`Locations for node ${nodeId}:`, locations);
  } catch (err) {
    console.error("Error loading locations:", err);
  }
}
