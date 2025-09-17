<?php
require 'api/db_connection.php';
session_start();

if (empty($_SESSION['email'])) {
    header("Location: login.php");
    exit;
}

if (!isset($_GET['request_id'])) {
    die("No request specified.");
}

$request_id = intval($_GET['request_id']);

// 1. Get request details
$stmt = $conn->prepare("SELECT * FROM requests WHERE id=? AND status='approved'");
$stmt->bind_param("i", $request_id);
$stmt->execute();
$res = $stmt->get_result();
if ($res->num_rows === 0) die("Request not found or not approved");
$request = $res->fetch_assoc();
$stmt->close();

$start = $request['start_date'];
$end   = $request['end_date'];
$params = array_map('strtolower', explode(',', $request['parameters']));

// 2. Get sensor readings in range
$stmt = $conn->prepare("SELECT node_id, timestamp, data FROM sensor_readings WHERE timestamp BETWEEN ? AND ? ORDER BY timestamp ASC");
$stmt->bind_param("ss", $start, $end);
$stmt->execute();
$result = $stmt->get_result();

// 3. CSV headers
header('Content-Type: text/csv');
header('Content-Disposition: attachment; filename="request_'.$request_id.'_data.csv"');
$output = fopen("php://output", "w");

// Build dynamic header
$header = ["node_id","timestamp"];
foreach ($params as $p) {
    $header[] = $p; // keep parameter as column
}
fputcsv($output, $header);

// 4. Write rows
while ($row = $result->fetch_assoc()) {
    $data = json_decode($row['data'], true);
    $csvRow = [$row['node_id'], $row['timestamp']];

    foreach ($params as $p) {
        if (isset($data[$p])) {
            // If it is array or object, store JSON string in CSV cell
            if (is_array($data[$p])) {
                $csvRow[] = json_encode($data[$p], JSON_UNESCAPED_UNICODE);
            } else {
                $csvRow[] = $data[$p];
            }
        } else {
            $csvRow[] = ""; // empty if parameter not found
        }
    }

    fputcsv($output, $csvRow);
}

fclose($output);
exit;