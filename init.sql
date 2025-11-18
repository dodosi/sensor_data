-- ============================================
-- Sensor Data Portal Database Initialization
-- Database: cmu_ur
-- ============================================

-- Create database if it doesn't exist (will be created by docker-compose)
-- USE cmu_ur;

-- ============================================
-- Table: users
-- Stores user accounts for authentication
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: requests
-- Stores data requests from users
-- ============================================
CREATE TABLE IF NOT EXISTS requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    parameters VARCHAR(500) NOT NULL COMMENT 'Comma-separated list of parameters (e.g., Temperature,Humidity)',
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    comment TEXT NULL COMMENT 'Rejection reason or admin notes',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_dates (start_date, end_date),
    FOREIGN KEY (user_id) REFERENCES users(email) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: sensor_readings
-- Stores sensor data readings from nodes
-- ============================================
CREATE TABLE IF NOT EXISTS sensor_readings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    node_id VARCHAR(255) NOT NULL,
    timestamp DATETIME NOT NULL,
    data JSON NOT NULL COMMENT 'JSON object containing sensor readings (temperature, humidity, pressure, rain, etc.)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_node_id (node_id),
    INDEX idx_timestamp (timestamp),
    INDEX idx_node_timestamp (node_id, timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Insert default admin user
-- Password: admin123 (change after first login!)
-- Email: admin@example.com
-- ============================================
-- Note: Password hash for 'admin123' using PASSWORD_DEFAULT
-- You should change this password after first login!
INSERT IGNORE INTO users (name, email, password, role) VALUES 
('Admin User', 'admin@example.com', '$2y$10$LdGJtg790AgbmJ5d74LddOPb1y9Ohoz9ROYavb9K5nDXoDtvYBpC2', 'admin');

-- ============================================
-- Sample data (optional - uncomment if needed)
-- ============================================
-- INSERT INTO sensor_readings (node_id, timestamp, data) VALUES
-- ('ENV_001', NOW(), '{"node_id":"ENV_001","timestamp":"2024-01-01T00:00:00Z","temperature":{"aht20":[24.5,25.0,24.8],"sht31":[24.6,25.1,24.9],"bme280":[24.4,24.9,24.7],"htu21":[24.5,25.0,24.8]},"humidity":{"aht20":[65.0,66.0,65.5],"sht31":[65.2,66.2,65.7],"bme280":[64.8,65.8,65.3],"htu21":[65.1,66.1,65.6]},"pressure":[1015.2,1015.5,1015.3],"wind":{"speed":5.2,"direction":180},"rain":{"intensity":0.0,"volume":0.0}}');

-- ============================================
-- End of initialization script
-- ============================================
