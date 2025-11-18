# Docker Setup Guide

This project has been dockerized using Docker and Docker Compose.

## Project Structure

```
sensor_data/
├── .env                    # Environment variables (create from .env.example)
├── docker-compose.yml      # Docker Compose configuration
├── init.sql                # Database initialization script
├── app/                    # Application directory
│   ├── Dockerfile          # PHP Apache container definition
│   ├── *.php              # PHP application files
│   ├── api/               # API endpoints
│   ├── css/               # Stylesheets
│   ├── js/                # JavaScript files
│   └── images/            # Image assets
└── DOCKER_SETUP.md        # This file
```

## Prerequisites

- Docker Desktop installed on your system
- Docker Compose (usually included with Docker Desktop)

## Quick Start

1. **Create environment file (optional):**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` to customize database credentials if needed.

2. **Build and start the containers:**
   ```bash
   docker-compose up -d
   ```

3. **Access the application:**
   - Web application: http://localhost:8080
   - MySQL database: localhost:3306

4. **Stop the containers:**
   ```bash
   docker-compose down
   ```

5. **Stop and remove volumes (clears database data):**
   ```bash
   docker-compose down -v
   ```

## Services

### Web Server (PHP + Apache)
- **Container name:** `sensor_data_web`
- **Port:** 8080 (mapped to container port 80)
- **PHP Version:** 8.1
- **Extensions:** mysqli, pdo, pdo_mysql
- **Build context:** `./app` directory

### Database (MySQL)
- **Container name:** `sensor_data_db`
- **Port:** 3306
- **MySQL Version:** 8.0
- **Database name:** `cmu_ur` (configurable via .env)
- **Root password:** `rootpassword` (configurable via .env)

## Environment Variables

The following environment variables can be configured in `.env` file:
- `DB_HOST=db` (MySQL service name)
- `DB_USER=root`
- `DB_PASSWORD=rootpassword`
- `DB_NAME=cmu_ur`

If `.env` file is not present, default values will be used. To customize:
1. Copy `.env.example` to `.env`
2. Edit `.env` with your preferred values

## Database Setup

1. **If you have an existing database schema:**
   - Place your SQL schema file in the project root
   - Rename it to `init.sql` (or update the volume mount in docker-compose.yml)
   - The schema will be automatically imported when the MySQL container starts for the first time

2. **To import data manually:**
   ```bash
   docker exec -i sensor_data_db mysql -uroot -prootpassword cmu_ur < your_database.sql
   ```

3. **To access MySQL CLI:**
   ```bash
   docker exec -it sensor_data_db mysql -uroot -prootpassword cmu_ur
   ```

## Development

The application files in `app/` are mounted as volumes, so changes to PHP files will be reflected immediately without rebuilding the container.

To rebuild the containers after changes to Dockerfile:
```bash
docker-compose up -d --build
```

## Troubleshooting

1. **Port already in use:**
   - Change the port mappings in `docker-compose.yml` if ports 8080 or 3306 are already in use

2. **Database connection issues:**
   - Ensure the MySQL container is running: `docker ps`
   - Check logs: `docker-compose logs db`
   - Verify environment variables in `.env` file or `docker-compose.yml`

3. **View logs:**
   ```bash
   docker-compose logs web
   docker-compose logs db
   ```

4. **Reset everything:**
   ```bash
   docker-compose down -v
   docker-compose up -d --build
   ```
