<?php
// DB connection
include 'db_connection.php';
if ($conn->connect_error) die("Connection failed");

$location_id = intval($_GET['location_id'] ?? 0);

$sql = "SELECT node FROM sensors WHERE location_id = $location_id";
$result = $conn->query($sql);

$nodes = [];
while ($row = $result->fetch_assoc()) {
    $nodes[] = $row['node'];
}

header('Content-Type: application/json');
echo json_encode($nodes);
?>
