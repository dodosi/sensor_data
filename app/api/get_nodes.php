<?php
include 'db_connection.php';

$sql = "SELECT node, name_display FROM sensors ORDER BY name_display ASC";
$result = $conn->query($sql);

$nodes = [];
while ($row = $result->fetch_assoc()) {
    $nodes[] = [
        'name' => $row['node'],
        'name_display' => $row['name_display']
    ];
}

header('Content-Type: application/json');
echo json_encode($nodes);
$conn->close();
?>
