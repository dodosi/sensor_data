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

// Ensure dates include time component for proper range query
// If date doesn't have time, add start/end of day
if (strlen($start) === 10) { // YYYY-MM-DD format
    $start .= ' 00:00:00';
}
if (strlen($end) === 10) { // YYYY-MM-DD format
    $end .= ' 23:59:59';
}

// Clean and normalize parameters
$params = array_map(function($p) {
    return trim(strtolower($p));
}, explode(',', $request['parameters']));
$params = array_filter($params); // Remove empty values

// 2. Get sensor readings in range
$stmt = $conn->prepare("SELECT node_id, timestamp, data FROM sensor_readings WHERE timestamp BETWEEN ? AND ? ORDER BY timestamp ASC");
$stmt->bind_param("ss", $start, $end);
$stmt->execute();
$result = $stmt->get_result();

// Check if we have any data
if ($result->num_rows === 0) {
    // Still output CSV with headers but show a message
    header('Content-Type: text/csv');
    header('Content-Disposition: attachment; filename="request_'.$request_id.'_data.csv"');
    $output = fopen("php://output", "w");
    $header = ["node_id","timestamp"];
    foreach ($params as $p) {
        $header[] = trim($p);
    }
    fputcsv($output, $header);
    // Add a row indicating no data found
    $noDataRow = ["No data found", "No readings in the specified date range"];
    for ($i = 0; $i < count($params); $i++) {
        $noDataRow[] = "";
    }
    fputcsv($output, $noDataRow);
    fclose($output);
    exit;
}

// 3. CSV headers
header('Content-Type: text/csv');
header('Content-Disposition: attachment; filename="request_'.$request_id.'_data.csv"');
$output = fopen("php://output", "w");

// Build dynamic header
$header = ["node_id","timestamp"];
foreach ($params as $p) {
    $header[] = trim($p); // trim whitespace
}
fputcsv($output, $header);

// 4. Write rows
$rowCount = 0;
while ($row = $result->fetch_assoc()) {
    $data = json_decode($row['data'], true);
    
    // Handle JSON decode failure
    if ($data === null && json_last_error() !== JSON_ERROR_NONE) {
        // Skip invalid JSON or log error
        continue;
    }
    
    // Ensure $data is an array
    if (!is_array($data)) {
        continue;
    }
    
    $csvRow = [$row['node_id'], $row['timestamp']];

    foreach ($params as $p) {
        $p = trim($p); // trim whitespace
        if (isset($data[$p])) {
            // If it is array or object, store JSON string in CSV cell
            if (is_array($data[$p]) || is_object($data[$p])) {
                $csvRow[] = json_encode($data[$p], JSON_UNESCAPED_UNICODE);
            } else {
                $csvRow[] = $data[$p];
            }
        } else {
            // Try case-insensitive matching as fallback
            $found = false;
            foreach ($data as $key => $value) {
                if (strtolower($key) === $p) {
                    if (is_array($value) || is_object($value)) {
                        $csvRow[] = json_encode($value, JSON_UNESCAPED_UNICODE);
                    } else {
                        $csvRow[] = $value;
                    }
                    $found = true;
                    break;
                }
            }
            if (!$found) {
                $csvRow[] = ""; // empty if parameter not found
            }
        }
    }

    fputcsv($output, $csvRow);
    $rowCount++;
}

// If no rows were written, add a message row
if ($rowCount === 0) {
    $noDataRow = ["No matching data", "No sensor readings matched the requested parameters"];
    for ($i = 0; $i < count($params); $i++) {
        $noDataRow[] = "";
    }
    fputcsv($output, $noDataRow);
}

fclose($output);
exit;