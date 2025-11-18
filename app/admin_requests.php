<?php
include 'navbar.php';
require 'api/db_connection.php';

// Start session if not already started
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Only admin can access
if (empty($_SESSION['email']) || strtolower($_SESSION['role']) !== 'admin') {
    header("Location: login.php");
    exit;
}

// Handle rejection with comment
if (isset($_POST['reject_request_id']) && isset($_POST['rejection_reason'])) {
    $id = $_POST['reject_request_id'];
    $reason = $_POST['rejection_reason'];

    $stmt = $conn->prepare("UPDATE requests SET status='rejected', comment=? WHERE id=?");
    if(!$stmt){
        die("Prepare failed: (" . $conn->errno . ") " . $conn->error);
    }
    $stmt->bind_param("si", $reason, $id);
    $stmt->execute();
    $stmt->close();
}

// Handle approval
if (isset($_GET['approve_id'])) {
    $id = $_GET['approve_id'];
    $stmt = $conn->prepare("UPDATE requests SET status='approved' WHERE id=?");
    if(!$stmt){
        die("Prepare failed: (" . $conn->errno . ") " . $conn->error);
    }
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $stmt->close();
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
.badge { font-size: 0.75rem; }
.btn-sm { margin: 0 2px; font-size: 0.75rem; }
.table td, .table th { font-size: 0.85rem; vertical-align: middle; }
textarea.form-control { font-size: 0.85rem; }
</style>
</head>
<body>
<div class="container py-4">
  <h2>Client Requests</h2>

  <table id="requestsTable" class="table table-striped table-hover table-bordered">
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
        <?php foreach($requests as $r): 
            $status = strtolower($r['status']);
        ?>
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
            if($status=='pending') echo '<span class="badge bg-warning text-dark">Pending</span>';
            elseif($status=='approved') echo '<span class="badge bg-success">Approved</span>';
            elseif($status=='rejected') echo '<span class="badge bg-danger">Rejected</span>';
            ?>
          </td>
          <td>
            <?php if($status=='pending'): ?>
              <a href="?approve_id=<?= $r['id'] ?>" class="btn btn-success btn-sm">Approve</a>
              <button class="btn btn-danger btn-sm" data-bs-toggle="modal" data-bs-target="#rejectModal<?= $r['id'] ?>">Reject</button>

              <!-- Reject Modal -->
              <div class="modal fade" id="rejectModal<?= $r['id'] ?>" tabindex="-1">
                <div class="modal-dialog">
                  <div class="modal-content">
                    <form method="POST">
                      <div class="modal-header">
                        <h5 class="modal-title">Reject Request #<?= $r['id'] ?></h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                      </div>
                      <div class="modal-body">
                        <div class="mb-2">
                          <label>Rejection Reason</label>
                          <textarea name="rejection_reason" class="form-control" rows="2" required></textarea>
                        </div>
                        <input type="hidden" name="reject_request_id" value="<?= $r['id'] ?>">
                      </div>
                      <div class="modal-footer">
                        <button type="submit" class="btn btn-danger btn-sm">Reject</button>
                        <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Cancel</button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>

            <?php elseif($status=='approved'): ?>
              <a href="download_data.php?request_id=<?= $r['id'] ?>" class="btn btn-primary btn-sm">Download</a>
            <?php elseif($status=='rejected'): ?>
              <!-- Button to open rejection reason modal -->
              <button class="btn btn-info btn-sm" data-bs-toggle="modal" data-bs-target="#reasonModal<?= $r['id'] ?>">View Reason</button>

              <!-- Rejection Reason Modal -->
              <div class="modal fade" id="reasonModal<?= $r['id'] ?>" tabindex="-1">
                <div class="modal-dialog">
                  <div class="modal-content">
                    <div class="modal-header">
                      <h5 class="modal-title">Rejection Reason for Request #<?= $r['id'] ?></h5>
                      <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                      <p><?= nl2br(htmlspecialchars($r['comment'])) ?></p>
                    </div>
                    <div class="modal-footer">
                      <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Close</button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Optional: keep other buttons if you want -->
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

<!-- Scripts -->
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<script src="https://cdn.datatables.net/1.13.6/js/jquery.dataTables.min.js"></script>
<script src="https://cdn.datatables.net/1.13.6/js/dataTables.bootstrap5.min.js"></script>

<script>
$(document).ready(function() {
    $('#requestsTable').DataTable({
        "pageLength": 10,
        "order": [[ 0, "desc" ]]
    });
});
</script>
</body>
</html>
