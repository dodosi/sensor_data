<?php
session_start(); // ensure session is started

// Check login state

 $loggedIn=false;
 $isAdmin  = false;
if(isset($_SESSION['role'])){
    $loggedIn = isset($_SESSION['user_id']);
    $isAdmin  = $_SESSION['role'] === 'admin';
    // default role for non-logged-in users
}

?>
<nav class="navbar navbar-expand-lg navbar-dark bg-primary">
  <div class="container-fluid">
    <a class="navbar-brand" href="index.html">Sensor Dashboard</a>
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
      <span class="navbar-toggler-icon"></span>
    </button>
    <div class="collapse navbar-collapse" id="navbarNav">
      <ul class="navbar-nav ms-auto">
        <li class="nav-item"><a class="nav-link" href="home.html">Home</a></li>
        <li class="nav-item"><a class="nav-link" href="about.html">About</a></li>
        <li class="nav-item"><a class="nav-link" href="team.html">Team</a></li>
        <!-- <li class="nav-item"><a class="nav-link" href="dashboard.html">Explorer</a></li> -->
 <!-- Guest links -->
            
            <li class="nav-item"><a class="nav-link" href="register.php">Register</a></li>
       
            <?php if ($isAdmin): ?>
                <!-- Admin-specific links -->
                <li class="nav-item"><a class="nav-link" href="admin_requests.php">All Requests</a></li>
                <li class="nav-item"><a class="nav-link" href="login.php">Logout</a></li>
            <?php else: ?>
                <!-- Regular user links -->
                <li class="nav-item"><a class="nav-link" href="dashboard.html">Dashboard</a></li>
                
            <?php endif; ?>
      
           
        
      </ul>
    </div>
  </div>
</nav>
