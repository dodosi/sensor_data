<?php
// DB connection
include 'db_connection.php';
if ($conn->connect_error) die("Connection failed");

// Fetch locations
$sql = "SELECT `id`, `location_name`, `latitude`, `longitude` FROM `locations` WHERE 1";
$result = $conn->query($sql);

$locations = [];
while ($row = $result->fetch_assoc()) {
    $locations[] = $row;
}

header('Content-Type: application/json');
echo json_encode($locations);
?>
