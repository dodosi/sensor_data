<?php
require 'db.php';
session_start();

if (!isset($_SESSION['user_id'])) {
    header("Location: login.php");
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $node_id    = $_POST['node_id'];
    $time_range = $_POST['time_range'];

    $stmt = $pdo->prepare("INSERT INTO data_requests (user_id, node_id, time_range) VALUES (?, ?, ?)");
    $stmt->execute([$_SESSION['user_id'], $node_id, $time_range]);

    echo "<p>Request submitted. Admin will review.</p>";
}
?>
<!DOCTYPE html>
<html>
<head><title>Request Data</title></head>
<body>
  <h2>Request Sensor Data</h2>
  <form method="POST">
    <label>Node ID:</label>
    <input type="text" name="node_id" required><br>

    <label>Time Range:</label>
    <select name="time_range" required>
      <option value="24h">Last 24 hours</option>
      <option value="7d">Last 7 days</option>
      <option value="30d">Last 30 days</option>
    </select><br>

    <button type="submit">Submit Request</button>
  </form>
</body>
</html>
