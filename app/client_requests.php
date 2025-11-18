<?php
include 'navbar.php';
require 'api/db_connection.php';

// Start session if not already started
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Redirect if not logged in
if (!isset($_SESSION['email'])) {
    header("Location: login.php");
    exit;
}

$user_id = $_SESSION['email'];
$message = "";

// Handle Add Request
if (isset($_POST['add_request'])) {
    $title       = $_POST['title'];
    $description = $_POST['description'];
    $start_date  = $_POST['start_date'];
    $end_date    = $_POST['end_date'];
    $parameters  = implode(',', $_POST['parameters']);
    $stmt = $conn->prepare("INSERT INTO requests (user_id, title, description, start_date, end_date, parameters, status, created_at) VALUES (?, ?, ?, ?, ?, ?, 'pending', NOW())");
    $stmt->bind_param("ssssss", $user_id, $title, $description, $start_date, $end_date, $parameters);
    $stmt->execute();
    $stmt->close();
    $message = "Request added successfully!";
}

// Handle Edit Request
if (isset($_POST['edit_request'])) {
    $id          = $_POST['request_id'];
    $title       = $_POST['title'];
    $description = $_POST['description'];
    $start_date  = $_POST['start_date'];
    $end_date    = $_POST['end_date'];
    $parameters  = implode(',', $_POST['parameters']);
    $stmt = $conn->prepare("UPDATE requests SET title=?, description=?, start_date=?, end_date=?, parameters=? WHERE id=? AND user_id=? AND status='pending'");
    $stmt->bind_param("sssssis", $title, $description, $start_date, $end_date, $parameters, $id, $user_id);
    $stmt->execute();
    $stmt->close();
    $message = "Request updated successfully!";
}

// Handle Delete Request
if (isset($_POST['delete_request'])) {
    $id = $_POST['request_id'];
    $stmt = $conn->prepare("DELETE FROM requests WHERE id=? AND user_id=? AND status='pending'");
    $stmt->bind_param("is", $id, $user_id);
    $stmt->execute();
    $stmt->close();
    $message = "Request deleted successfully!";
}

// Fetch all requests
$requests = [];
$result = $conn->query("SELECT * FROM requests WHERE user_id='$user_id' ORDER BY created_at DESC");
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
<title>My Requests</title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdn.datatables.net/1.13.6/css/dataTables.bootstrap5.min.css">
<style>
body { background: #f0f2f5; font-family: Arial, sans-serif; }
.table td, .table th { font-size: 0.85rem; vertical-align: middle; }
.badge { font-size: 0.75rem; }
.btn-sm { font-size: 0.75rem; margin: 0 2px; }
</style>
</head>
<body>
<div class="container py-4">
  <h2 class="mb-4">My Data Requests</h2>

  <?php if ($message): ?>
    <div class="alert alert-success"><?= $message ?></div>
  <?php endif; ?>

  <!-- Add Request Button -->
  <button class="btn btn-success mb-3" data-bs-toggle="modal" data-bs-target="#addRequestModal">Add New Request</button>

  <!-- Requests Table -->
  <table id="requestsTable" class="table table-bordered table-striped align-middle">
    <thead class="table-dark">
      <tr>
        <th>#</th>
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
      <?php foreach($requests as $i => $req): ?>
      <tr>
        <td><?= $i+1 ?></td>
        <td><?= htmlspecialchars($req['title']) ?></td>
        <td><?= htmlspecialchars($req['description']) ?></td>
        <td><?= htmlspecialchars($req['start_date']) ?></td>
        <td><?= htmlspecialchars($req['end_date']) ?></td>
        <td><?= htmlspecialchars($req['parameters']) ?></td>
        <td>
          <span class="badge <?= $req['status']=='approved' ? 'bg-success' : ($req['status']=='rejected' ? 'bg-danger' : 'bg-warning text-dark') ?>">
            <?= htmlspecialchars($req['status']) ?>
          </span>
        </td>
        <td>
          <?php if($req['status']=='approved'): ?>
            <a href="download_data.php?request_id=<?= $req['id'] ?>" class="btn btn-info btn-sm">Download</a>
          <?php elseif($req['status']=='rejected'): ?>
            <button class="btn btn-info btn-sm" data-bs-toggle="modal" data-bs-target="#reasonModal<?= $req['id'] ?>">View Reason</button>
          <?php endif; ?>

          <?php if($req['status']=='pending'): ?>
            <!-- Edit Button -->
            <button class="btn btn-primary btn-sm" data-bs-toggle="modal" data-bs-target="#editModal<?= $req['id'] ?>">Edit</button>
            <!-- Delete Form -->
            <form method="POST" style="display:inline;">
              <input type="hidden" name="request_id" value="<?= $req['id'] ?>">
              <button type="submit" name="delete_request" class="btn btn-danger btn-sm" onclick="return confirm('Are you sure?')">Delete</button>
            </form>
          <?php endif; ?>
        </td>
      </tr>

      <!-- Edit Modal -->
      <div class="modal fade" id="editModal<?= $req['id'] ?>" tabindex="-1">
        <div class="modal-dialog">
          <div class="modal-content">
            <form method="POST">
              <div class="modal-header">
                <h5 class="modal-title">Edit Request</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
              </div>
              <div class="modal-body">
                <input type="hidden" name="request_id" value="<?= $req['id'] ?>">
                <div class="mb-2"><input type="text" name="title" class="form-control" value="<?= htmlspecialchars($req['title']) ?>" required></div>
                <div class="mb-2"><textarea name="description" class="form-control" rows="2" required><?= htmlspecialchars($req['description']) ?></textarea></div>
                <div class="mb-2"><label>Start Date</label><input type="date" name="start_date" class="form-control" value="<?= $req['start_date'] ?>" required></div>
                <div class="mb-2"><label>End Date</label><input type="date" name="end_date" class="form-control" value="<?= $req['end_date'] ?>" required></div>
                <div class="mb-2">
                    <label>Parameters</label>
                    <div class="form-check">
                      <input class="form-check-input" type="checkbox" name="parameters[]" value="Temperature" id="paramTemp">
                      <label class="form-check-label" for="paramTemp">Temperature</label>
                    </div>
                    <div class="form-check">
                      <input class="form-check-input" type="checkbox" name="parameters[]" value="Humidity" id="paramHum">
                      <label class="form-check-label" for="paramHum">Humidity</label>
                    </div>
                    <div class="form-check">
                      <input class="form-check-input" type="checkbox" name="parameters[]" value="Pressure" id="paramPress">
                      <label class="form-check-label" for="paramPress">Pressure</label>
                    </div>
                    <div class="form-check">
                      <input class="form-check-input" type="checkbox" name="parameters[]" value="Rain" id="paramRain">
                      <label class="form-check-label" for="paramRain">Rain</label>
                    </div>
                  </div>

              </div>
              <div class="modal-footer">
                <button type="submit" name="edit_request" class="btn btn-primary">Save Changes</button>
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- Rejection Reason Modal -->
      <?php if($req['status']=='rejected'): ?>
      <div class="modal fade" id="reasonModal<?= $req['id'] ?>" tabindex="-1">
        <div class="modal-dialog">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">Rejection Reason for Request #<?= $req['id'] ?></h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <p><?= htmlspecialchars($req['comment']) ?></p>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Close</button>
            </div>
          </div>
        </div>
      </div>
      <?php endif; ?>

      <?php endforeach; ?>
    </tbody>
  </table>
</div>

<!-- Add Request Modal -->
<div class="modal fade" id="addRequestModal" tabindex="-1">
  <div class="modal-dialog">
    <div class="modal-content">
      <form method="POST">
        <div class="modal-header">
          <h5 class="modal-title">Add New Request</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body">
          <div class="mb-2"><input type="text" name="title" class="form-control" placeholder="Request Title" required></div>
          <div class="mb-2"><textarea name="description" class="form-control" rows="2" placeholder="Request Description" required></textarea></div>
          <div class="mb-2"><label>Start Date</label><input type="date" name="start_date" class="form-control" required></div>
          <div class="mb-2"><label>End Date</label><input type="date" name="end_date" class="form-control" required></div>
          <div class="mb-2">
                <label>Parameters</label>
                <div class="form-check">
                  <input class="form-check-input" type="checkbox" name="parameters[]" value="Temperature" id="paramTemp">
                  <label class="form-check-label" for="paramTemp">Temperature</label>
                </div>
                <div class="form-check">
                  <input class="form-check-input" type="checkbox" name="parameters[]" value="Humidity" id="paramHum">
                  <label class="form-check-label" for="paramHum">Humidity</label>
                </div>
                <div class="form-check">
                  <input class="form-check-input" type="checkbox" name="parameters[]" value="Pressure" id="paramPress">
                  <label class="form-check-label" for="paramPress">Pressure</label>
                </div>
                <div class="form-check">
                  <input class="form-check-input" type="checkbox" name="parameters[]" value="Rain" id="paramRain">
                  <label class="form-check-label" for="paramRain">Rain</label>
                </div>
              </div>
        </div>
        <div class="modal-footer">
          <button type="submit" name="add_request" class="btn btn-success">Add Request</button>
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
        </div>
      </form>
    </div>
  </div>
</div>

<script src="https://code.jquery.com/jquery-3.7.0.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://cdn.datatables.net/1.13.6/js/jquery.dataTables.min.js"></script>
<script src="https://cdn.datatables.net/1.13.6/js/dataTables.bootstrap5.min.js"></script>
<script>
$(document).ready(function() {
    $('#requestsTable').DataTable({
        "pageLength": 5,
        "lengthMenu": [5, 10, 25, 50],
        "order": [[ 0, "asc" ]]
    });
});
</script>
</body>
</html>
