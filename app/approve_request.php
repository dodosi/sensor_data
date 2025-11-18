<?php
require 'api/db_connection.php';
session_start();

if (empty($_SESSION['email']) || strtolower($_SESSION['role']) !== 'admin') {
    header("Location: login.php");
    exit;
}

if (isset($_GET['id'])) {
    $id = intval($_GET['id']);
    if ($id > 0) {
        $stmt = $conn->prepare("UPDATE requests SET status='approved' WHERE id=?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $stmt->close();
    }
}

header("Location: admin_requests.php");
exit;
