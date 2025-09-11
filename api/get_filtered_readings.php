<?php
include 'db_connection.php';

$locationId = isset($_GET['location_id']) ? $conn->real_escape_string($_GET['location_id']) : '';
$nodeId = isset($_GET['node_id']) ? $conn->real_escape_string($_GET['node_id']) : '';
$range = isset($_GET['range']) ? $_GET['range'] : '';

$conditions = [];
if (!empty($locationId)) {
    $conditions[] = "location_id = '$locationId'";
}
if (!empty($nodeId)) {
    $conditions[] = "node_id = '$nodeId'";
}
if (!empty($range)) {
    switch ($range) {
        case 'hour':
            $conditions[] = "timestamp >= NOW() - INTERVAL 1 HOUR";
            break;
        case 'day':
            $conditions[] = "DATE(timestamp) = CURDATE()";
            break;
        case 'week':
            $conditions[] = "YEARWEEK(timestamp, 1) = YEARWEEK(CURDATE(), 1)";
            break;
        case 'month':
            $conditions[] = "MONTH(timestamp) = MONTH(CURDATE()) AND YEAR(timestamp) = YEAR(CURDATE())";
            break;
        case 'year':
            $conditions[] = "YEAR(timestamp) = YEAR(CURDATE())";
            break;
    }
}

$where = count($conditions) > 0 ? 'WHERE ' . implode(' AND ', $conditions) : '';

$query = "SELECT timestamp, data FROM sensor_readings $where ORDER BY timestamp DESC LIMIT 100";
$result = $conn->query($query);

$data = [];
if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $data[] = $row;
    }
}

header('Content-Type: application/json');
echo json_encode($data);
?>
