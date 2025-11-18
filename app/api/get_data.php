<?php
include 'db_connection.php';

$nodeId = isset($_GET['node_id']) ? $conn->real_escape_string($_GET['node_id']) : '';
$range = isset($_GET['time_range']) ? $_GET['time_range'] : 'hourly'; // default to hourly
$nodeId='ENV_00'.$nodeId;
if (empty($nodeId)) {
    http_response_code(400);
    echo json_encode(["error" => "Missing node_id"]);
    exit;
}

// Determine date range
$now = date('Y-m-d H:i:s');
switch ($range) {
    case 'hourly':
        $from = date('Y-m-d H:i:s', strtotime('-1 hour'));
        break;
    case 'daily':
        $from = date('Y-m-d H:i:s', strtotime('-1 day'));
        break;
    case 'weekly':
        $from = date('Y-m-d H:i:s', strtotime('-1 week'));
        break;
    case 'monthly':
        $from = date('Y-m-d H:i:s', strtotime('-1 month'));
        break;
    case 'yearly':
        $from = date('Y-m-d H:i:s', strtotime('-1 year'));
        break;
    default:
        $from = date('Y-m-d H:i:s', strtotime('-1 year'));
}

$query = "SELECT timestamp, data 
          FROM sensor_readings 
          WHERE node_id = '$nodeId' 
          AND timestamp BETWEEN '$from' AND '$now'
          ORDER BY timestamp ASC";

$result = $conn->query($query);
$data = [];
//echo $query;
if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $data[] = $row;
    }
}

header('Content-Type: application/json');
echo json_encode($data);
?>
