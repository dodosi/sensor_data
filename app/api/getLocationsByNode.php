<?php
// DB connection
include 'db_connection.php';
if ($conn->connect_error) die("Connection failed");

$node_id = addslashes($_GET['node_id']);

$sql = "SELECT location_name FROM sensors a,locations b WHERE a.node = '$node_id' and a.location_id = b.id";
//echo $sql; // Debugging line to check the SQL query
$result = $conn->query($sql);
$nodes = "";
while ($row = $result->fetch_assoc()) {
    $nodes = $row['location_name'];
}
echo  $nodes;
?>
