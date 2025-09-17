<?php
require 'api/db_connection.php';
session_start();

// Only admin can access
if (empty($_SESSION['email']) ) {
    header("Location: login.php");
    exit;
}

// Fetch all requests
$requests = [];
$result = $conn->query("SELECT * FROM requests ORDER BY created_at DESC");
if ($result) {
    while ($row = $result->fetch_assoc()) {
        $requests[] = $row;
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Admin - Requests</title>

<!-- Bootstrap CSS -->
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">

<!-- DataTables CSS -->
<link rel="stylesheet" href="https://cdn.datatables.net/1.13.6/css/dataTables.bootstrap5.min.css">

<style>
body { background: #f0f2f5; font-family: Arial, sans-serif; }
.container { margin-top: 40px; }
h2 { margin-bottom: 20px; color: #333; }
.badge { font-size: 0.85rem; }
.btn-sm { margin: 0 2px; }
</style>
</head>
<body>
<div class="container py-4">
  <h2>All User Requests</h2>

  <table id="requestsTable" class="table table-bordered table-striped align-middle">
    <thead class="table-dark">
      <tr>
        <th>ID</th>
        <th>User Email</th>
        <th>Title</th>
        <th>Description</th>
        <th>Start Date</th>
        <th>End Date</th>
        <th>Parameters</th>
        <th>Status</th>
        <th>Actions</th>
      </tr>
    </thead>
    <tbody>
      <?php if(count($requests) > 0): ?>
        <?php foreach($requests as $r): ?>
        <tr>
          <td><?= $r['id'] ?></td>
          <td><?= htmlspecialchars($r['user_id']) ?></td>
          <td><?= htmlspecialchars($r['title']) ?></td>
          <td><?= htmlspecialchars($r['description']) ?></td>
          <td><?= $r['start_date'] ?></td>
          <td><?= $r['end_date'] ?></td>
          <td><?= htmlspecialchars($r['parameters']) ?></td>
          <td>
            <?php
            $status = strtolower($r['status']);
            if($status=='pending') echo '<span class="badge bg-warning text-dark">Pending</span>';
            elseif($status=='approved') echo '<span class="badge bg-success">Approved</span>';
            elseif($status=='rejected') echo '<span class="badge bg-danger">Rejected</span>';
            ?>
          </td>
          <td>
            <?php if($status=='pending'): ?>
              <a href="approve_request.php?id=<?= $r['id'] ?>" class="btn btn-success btn-sm">Approve</a>
              <a href="reject_request.php?id=<?= $r['id'] ?>" class="btn btn-danger btn-sm">Reject</a>
            <?php elseif($status=='approved'): ?>
              <a href="download_data.php?request_id=<?= $r['id'] ?>" class="btn btn-primary btn-sm">Download</a>
            <?php endif; ?>
          </td>
        </tr>
        <?php endforeach; ?>
      <?php else: ?>
        <tr><td colspan="9" class="text-center">No requests found.</td></tr>
      <?php endif; ?>
    </tbody>
  </table>
</div>

<!-- Bootstrap JS -->
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>

<!-- jQuery + DataTables -->
<script src="https://code.jquery.com/jquery-3.7.0.min.js"></script>
<script src="https://cdn.datatables.net/1.13.6/js/jquery.dataTables.min.js"></script>
<script src="https://cdn.datatables.net/1.13.6/js/dataTables.bootstrap5.min.js"></script>

<script>
$(document).ready(function() {
    $('#requestsTable').DataTable({
        "paging": true,       // Enable pagination
        "pageLength": 5,      // Default 5 rows per page
        "lengthMenu": [5, 10, 25, 50], // Options for rows
        "ordering": true,     // Enable sorting
        "info": true,         // Show "Showing X of Y entries"
        "searching": true,    // Enable search
        "responsive": true    // Mobile-friendly
    });
});
</script>
</body>
</html>
