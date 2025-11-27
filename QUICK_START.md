# Quick Start Guide - Running on Windows with Docker

## Prerequisites

1. **Docker Desktop for Windows** must be installed and running
   - Download from: https://www.docker.com/products/docker-desktop
   - Make sure Docker Desktop is **started** (you should see the Docker icon in system tray)

2. **Verify Docker is running:**
   - Open PowerShell or Command Prompt
   - Run: `docker --version`
   - Run: `docker-compose --version`
   - If these commands work, you're ready!

## Step-by-Step Instructions

### 1. Navigate to Project Directory
```powershell
cd C:\xampp\htdocs\sensor_data
```

### 2. Start Docker Containers
```powershell
docker-compose up -d
```

This will:
- Build the PHP Apache container (first time only)
- Pull MySQL 8.0 image (if not already downloaded)
- Start both containers
- Initialize the database with tables and default admin user

**First time will take a few minutes** to download images and build.

### 3. Check Container Status
```powershell
docker-compose ps
```

You should see both containers running:
- `sensor_data_web` (PHP/Apache)
- `sensor_data_db` (MySQL)

### 4. Access the Application

- **Web Application:** http://localhost:8080
- **MySQL Database:** localhost:3306
  - Username: `root`
  - Password: `rootpassword`
  - Database: `cmu_ur`

### 5. Login Credentials

**Default Admin Account:**
- Email: `admin@example.com`
- Password: `admin123`

**Note:** Change this password after first login!

## Useful Commands

### View Logs
```powershell
# View all logs
docker-compose logs

# View web server logs
docker-compose logs web

# View database logs
docker-compose logs db

# Follow logs in real-time
docker-compose logs -f web
```

### Stop Containers
```powershell
docker-compose stop
```

### Start Containers (after stopping)
```powershell
docker-compose start
```

### Stop and Remove Containers
```powershell
docker-compose down
```

### Stop and Remove Containers + Database Data
```powershell
docker-compose down -v
```
⚠️ **Warning:** This will delete all database data!

### Rebuild After Code Changes
```powershell
docker-compose up -d --build
```

### Access MySQL Command Line
```powershell
docker exec -it sensor_data_db mysql -uroot -prootpassword cmu_ur
```

### Access PHP Container Shell
```powershell
docker exec -it sensor_data_web bash
```

## Troubleshooting

### Port Already in Use
If port 8080 or 3306 is already in use:
1. Edit `docker-compose.yml`
2. Change port mappings:
   ```yaml
   ports:
     - "8081:80"  # Change 8080 to 8081
   ```
3. Restart: `docker-compose up -d`

### Database Connection Issues
1. Check if MySQL container is running: `docker-compose ps`
2. Check MySQL logs: `docker-compose logs db`
3. Wait a few seconds after starting - MySQL needs time to initialize

### Application Not Loading
1. Check web container logs: `docker-compose logs web`
2. Verify containers are running: `docker-compose ps`
3. Try accessing: http://localhost:8080/index.php

### Reset Everything
```powershell
# Stop and remove everything
docker-compose down -v

# Remove images (optional)
docker rmi sensor_data_web

# Start fresh
docker-compose up -d --build
```

## Development Tips

- **Code Changes:** Files in `app/` directory are mounted as volumes, so PHP changes are reflected immediately (no rebuild needed)
- **Database Changes:** If you modify `init.sql`, you need to reset the database:
  ```powershell
  docker-compose down -v
  docker-compose up -d
  ```

## Next Steps

1. Access http://localhost:8080
2. Login with admin credentials
3. Test the application features
4. Create test users via registration
5. Add sensor data via API endpoints

---

**Need Help?** Check the logs first: `docker-compose logs`

