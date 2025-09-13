const mysql = require('mysql2/promise');
require('dotenv').config();

async function createLocationsTable() {
  let connection;
  
  try {
    // Create database connection
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: process.env.DB_PORT
    });

    console.log('Connected to MySQL database');

    // Create locations table
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS locations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        city VARCHAR(100) NOT NULL,
        address TEXT NOT NULL,
        phone VARCHAR(20),
        email VARCHAR(100),
        manager VARCHAR(100),
        capacity INT DEFAULT 0,
        status ENUM('Active', 'Inactive', 'Maintenance') DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `;
    
    await connection.execute(createTableQuery);
    console.log('Locations table created successfully');

    // Add location_id column to vehicles table if it doesn't exist
    try {
      await connection.execute('ALTER TABLE vehicles ADD COLUMN location_id INT');
      console.log('Added location_id column to vehicles table');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('location_id column already exists in vehicles table');
      } else {
        throw error;
      }
    }

  } catch (error) {
    console.error('Error creating locations table:', error);
  } finally {
    if (connection) {
      await connection.end();
      console.log('Database connection closed');
    }
  }
}

// Run the script
createLocationsTable();

