<?php 	 
// Use environment variables if available (Docker), otherwise use defaults (local development)
$localhost = getenv('DB_HOST') ?: "127.0.0.1";
$username = getenv('DB_USER') ?: "root";
$password = getenv('DB_PASSWORD') ?: "";
$dbname = getenv('DB_NAME') ?: "cmu_ur";

// db connection
$conn = new mysqli($localhost, $username, $password, $dbname);
// check connection
if($conn->connect_error) {
  die("Connection Failed : " . $conn->connect_error);
} else {
  // echo "Successfully connected";
}

?>