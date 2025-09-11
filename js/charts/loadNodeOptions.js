export async function loadNodeOptions() {
  const select = document.getElementById('nodeSelect');
  const locationTitle = document.getElementById('locationTitle');

  // Function to update header
  const updateLocationTitle = () => {
    const selectedOption = select.options[select.selectedIndex];
    const locationName = selectedOption?.getAttribute('data-display') || selectedOption?.text;
    locationTitle.textContent = `Node Location: ${locationName || ''}`;
  };

  // Change listener
  select.addEventListener('change', updateLocationTitle);

  try {
    const res = await fetch('http://localhost/sensor_data/api/get_nodes.php');
    const nodes = await res.json();

    select.innerHTML = '';
    nodes.forEach(node => {
      const opt = document.createElement('option');
      opt.value = node.name;                 // API node id
      opt.textContent = node.name_display;   // human-readable
      opt.setAttribute('data-display', node.name_display);
      select.appendChild(opt);
    });

    // Default selection
    if (nodes.length > 0) {
      select.value = nodes[0].name;
      updateLocationTitle(); // update header for default
    }

    console.log('Nodes loaded:', nodes);
  } catch (err) {
    console.error('Error loading nodes:', err);
  }
}
