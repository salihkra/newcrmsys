const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
let connection;

// Initialize database connection
async function initializeDatabase() {
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: process.env.DB_PORT
    });

    console.log('Connected to MySQL database');

    // Create vehicles table if it doesn't exist
    const createVehiclesTableQuery = `
      CREATE TABLE IF NOT EXISTS vehicles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        make VARCHAR(50) NOT NULL,
        model VARCHAR(50) NOT NULL,
        year INT NOT NULL,
        license_plate VARCHAR(20) UNIQUE NOT NULL,
        vin VARCHAR(17) UNIQUE NOT NULL,
        color VARCHAR(30) NOT NULL,
        fuel_type ENUM('Gasoline', 'Diesel', 'Electric', 'Hybrid', 'LPG') NOT NULL,
        transmission ENUM('Manual', 'Automatic') NOT NULL,
        mileage INT NOT NULL,
        daily_rate DECIMAL(10,2) NOT NULL,
        status ENUM('Available', 'Rented', 'Maintenance', 'Out of Service') DEFAULT 'Available',
        features TEXT,
        image_url VARCHAR(255),
        location_id INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `;
    await connection.execute(createVehiclesTableQuery);
    console.log('Vehicles table created or already exists');

    // Create locations table if it doesn't exist
    const createLocationsTableQuery = `
      CREATE TABLE IF NOT EXISTS locations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        city VARCHAR(50) NOT NULL,
        address TEXT NOT NULL,
        phone VARCHAR(20),
        email VARCHAR(100),
        status ENUM('Active', 'Inactive') DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `;
    await connection.execute(createLocationsTableQuery);
    console.log('Locations table created or already exists');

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

    // Add foreign key constraint if it doesn't exist
    try {
      await connection.execute('ALTER TABLE vehicles ADD CONSTRAINT fk_vehicle_location FOREIGN KEY (location_id) REFERENCES locations(id)');
      console.log('Added foreign key constraint for vehicle location');
    } catch (error) {
      if (error.code === 'ER_DUP_KEYNAME') {
        console.log('Foreign key constraint already exists');
      } else {
        throw error;
      }
    }

    // Create customers table if it doesn't exist
    const createCustomersTableQuery = `
      CREATE TABLE IF NOT EXISTS customers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        first_name VARCHAR(50) NOT NULL,
        last_name VARCHAR(50) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        phone VARCHAR(20) NOT NULL,
        date_of_birth DATE NOT NULL,
        id_number VARCHAR(20) UNIQUE NOT NULL,
        license_number VARCHAR(20) UNIQUE NOT NULL,
        license_expiry DATE NOT NULL,
        address TEXT NOT NULL,
        city VARCHAR(50) NOT NULL,
        postal_code VARCHAR(10),
        emergency_contact_name VARCHAR(100),
        emergency_contact_phone VARCHAR(20),
        total_rentals INT DEFAULT 0,
        total_spent DECIMAL(10,2) DEFAULT 0.00,
        status ENUM('Active', 'Inactive', 'Suspended') DEFAULT 'Active',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `;
    await connection.execute(createCustomersTableQuery);
    console.log('Customers table created or already exists');

    // Create bookings table if it doesn't exist
    const createBookingsTableQuery = `
      CREATE TABLE IF NOT EXISTS bookings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        customer_id INT NOT NULL,
        vehicle_id INT NOT NULL,
        pickup_location_id INT NOT NULL,
        return_location_id INT NOT NULL,
        pickup_date DATETIME NOT NULL,
        return_date DATETIME NOT NULL,
        total_days INT NOT NULL,
        daily_rate DECIMAL(10,2) NOT NULL,
        total_amount DECIMAL(10,2) NOT NULL,
        deposit_amount DECIMAL(10,2) DEFAULT 0.00,
        status ENUM('Pending', 'Confirmed', 'Active', 'Completed', 'Cancelled') DEFAULT 'Pending',
        payment_status ENUM('Pending', 'Partial', 'Paid', 'Refunded') DEFAULT 'Pending',
        payment_method ENUM('Cash', 'Credit Card', 'Bank Transfer', 'Online Payment') DEFAULT 'Cash',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
        FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
        FOREIGN KEY (pickup_location_id) REFERENCES locations(id) ON DELETE CASCADE,
        FOREIGN KEY (return_location_id) REFERENCES locations(id) ON DELETE CASCADE
      )
    `;
    await connection.execute(createBookingsTableQuery);
    console.log('Bookings table created or already exists');

    // Müşteri segmentasyonu tablosu oluştur
    const createCustomerSegmentsTableQuery = `
      CREATE TABLE IF NOT EXISTS customer_segments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        criteria JSON NOT NULL,
        color VARCHAR(7) DEFAULT '#3B82F6',
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `;
    await connection.execute(createCustomerSegmentsTableQuery);
    console.log('Müşteri segmentasyonu tablosu oluşturuldu');

    // Müşteri segment atamaları tablosu oluştur
    const createCustomerSegmentAssignmentsTableQuery = `
      CREATE TABLE IF NOT EXISTS customer_segment_assignments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        customer_id INT NOT NULL,
        segment_id INT NOT NULL,
        assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        assigned_by VARCHAR(100) DEFAULT 'Sistem',
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
        FOREIGN KEY (segment_id) REFERENCES customer_segments(id) ON DELETE CASCADE,
        UNIQUE KEY unique_customer_segment (customer_id, segment_id)
      )
    `;
    await connection.execute(createCustomerSegmentAssignmentsTableQuery);
    console.log('Müşteri segment atamaları tablosu oluşturuldu');

    // Müşteriler tablosuna segment_id sütunu ekle
    try {
      await connection.execute('ALTER TABLE customers ADD COLUMN segment_id INT');
      console.log('Müşteriler tablosuna segment_id sütunu eklendi');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('segment_id sütunu zaten mevcut');
      } else {
        throw error;
      }
    }

    // Foreign key constraint ekle
    try {
      await connection.execute('ALTER TABLE customers ADD CONSTRAINT fk_customer_segment FOREIGN KEY (segment_id) REFERENCES customer_segments(id)');
      console.log('Müşteri segment foreign key constraint eklendi');
    } catch (error) {
      if (error.code === 'ER_DUP_KEYNAME') {
        console.log('Foreign key constraint zaten mevcut');
      } else {
        throw error;
      }
    }
  } catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
  }
}

// Vehicle Routes

// Get all vehicles with filtering
app.get('/api/vehicles', async (req, res) => {
  try {
    const { 
      make, 
      model, 
      year, 
      fuel_type, 
      transmission, 
      status, 
      min_price, 
      max_price,
      search,
      location_id
    } = req.query;

    let query = `
      SELECT v.*, l.name as location_name, l.city as location_city 
      FROM vehicles v 
      LEFT JOIN locations l ON v.location_id = l.id 
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ' AND (v.make LIKE ? OR v.model LIKE ? OR v.license_plate LIKE ? OR v.vin LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    if (make) {
      query += ' AND v.make = ?';
      params.push(make);
    }

    if (model) {
      query += ' AND v.model = ?';
      params.push(model);
    }

    if (year) {
      query += ' AND v.year = ?';
      params.push(year);
    }

    if (fuel_type) {
      query += ' AND v.fuel_type = ?';
      params.push(fuel_type);
    }

    if (transmission) {
      query += ' AND v.transmission = ?';
      params.push(transmission);
    }

    if (status) {
      query += ' AND v.status = ?';
      params.push(status);
    }

    if (location_id) {
      query += ' AND v.location_id = ?';
      params.push(location_id);
    }

    if (min_price) {
      query += ' AND v.daily_rate >= ?';
      params.push(min_price);
    }

    if (max_price) {
      query += ' AND v.daily_rate <= ?';
      params.push(max_price);
    }

    query += ' ORDER BY v.created_at DESC';

    const [rows] = await connection.execute(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching vehicles:', error);
    res.status(500).json({ error: 'Failed to fetch vehicles' });
  }
});

// Get vehicle by ID
app.get('/api/vehicles/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await connection.execute('SELECT * FROM vehicles WHERE id = ?', [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching vehicle:', error);
    res.status(500).json({ error: 'Failed to fetch vehicle' });
  }
});

// Add new vehicle
app.post('/api/vehicles', async (req, res) => {
  try {
    const {
      make,
      model,
      year,
      license_plate,
      vin,
      color,
      fuel_type,
      transmission,
      mileage,
      daily_rate,
      features,
      image_url,
      location_id
    } = req.body;

    const query = `
      INSERT INTO vehicles (
        make, model, year, license_plate, vin, color, fuel_type, 
        transmission, mileage, daily_rate, features, image_url, location_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await connection.execute(query, [
      make, model, year, license_plate, vin, color, fuel_type,
      transmission, mileage, daily_rate, features, image_url, location_id
    ]);

    res.status(201).json({
      id: result.insertId,
      message: 'Vehicle added successfully'
    });
  } catch (error) {
    console.error('Error adding vehicle:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ error: 'Vehicle with this license plate or VIN already exists' });
    } else {
      res.status(500).json({ error: 'Failed to add vehicle' });
    }
  }
});

// Update vehicle
app.put('/api/vehicles/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      make,
      model,
      year,
      license_plate,
      vin,
      color,
      fuel_type,
      transmission,
      mileage,
      daily_rate,
      status,
      features,
      image_url,
      location_id
    } = req.body;

    const query = `
      UPDATE vehicles SET 
        make = ?, model = ?, year = ?, license_plate = ?, vin = ?, 
        color = ?, fuel_type = ?, transmission = ?, mileage = ?, 
        daily_rate = ?, status = ?, features = ?, image_url = ?, location_id = ?
      WHERE id = ?
    `;

    const [result] = await connection.execute(query, [
      make, model, year, license_plate, vin, color,
      fuel_type, transmission, mileage, daily_rate, status, features, image_url, location_id, id
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }

    res.json({ message: 'Vehicle updated successfully' });
  } catch (error) {
    console.error('Error updating vehicle:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ error: 'Vehicle with this license plate or VIN already exists' });
    } else {
      res.status(500).json({ error: 'Failed to update vehicle' });
    }
  }
});

// Delete vehicle
app.delete('/api/vehicles/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await connection.execute('DELETE FROM vehicles WHERE id = ?', [id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    
    res.json({ message: 'Vehicle deleted successfully' });
  } catch (error) {
    console.error('Error deleting vehicle:', error);
    res.status(500).json({ error: 'Failed to delete vehicle' });
  }
});

// Get vehicle filter options
app.get('/api/vehicles/filters/options', async (req, res) => {
  try {
    const [makes] = await connection.execute('SELECT DISTINCT make FROM vehicles ORDER BY make');
    const [models] = await connection.execute('SELECT DISTINCT model FROM vehicles ORDER BY model');
    const [years] = await connection.execute('SELECT DISTINCT year FROM vehicles ORDER BY year DESC');
    const [fuelTypes] = await connection.execute('SELECT DISTINCT fuel_type FROM vehicles ORDER BY fuel_type');
    const [transmissions] = await connection.execute('SELECT DISTINCT transmission FROM vehicles ORDER BY transmission');
    const [statuses] = await connection.execute('SELECT DISTINCT status FROM vehicles ORDER BY status');
    const [locations] = await connection.execute('SELECT id, name, city FROM locations WHERE status = "Active" ORDER BY name');

    res.json({
      makes: makes.map(row => row.make),
      models: models.map(row => row.model),
      years: years.map(row => row.year),
      fuelTypes: fuelTypes.map(row => row.fuel_type),
      transmissions: transmissions.map(row => row.transmission),
      statuses: statuses.map(row => row.status),
      locations: locations
    });
  } catch (error) {
    console.error('Error fetching filter options:', error);
    res.status(500).json({ error: 'Failed to fetch filter options' });
  }
});

// Location Routes

// Get all locations
app.get('/api/locations', async (req, res) => {
  try {
    const [rows] = await connection.execute(`
      SELECT l.*, COUNT(v.id) as vehicle_count 
      FROM locations l 
      LEFT JOIN vehicles v ON l.id = v.location_id 
      GROUP BY l.id 
      ORDER BY l.name
    `);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching locations:', error);
    res.status(500).json({ error: 'Failed to fetch locations' });
  }
});

// Get location by ID
app.get('/api/locations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await connection.execute('SELECT * FROM locations WHERE id = ?', [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Location not found' });
    }
    
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching location:', error);
    res.status(500).json({ error: 'Failed to fetch location' });
  }
});

// Add new location
app.post('/api/locations', async (req, res) => {
  try {
    const { name, city, address, phone, email } = req.body;

    const query = `
      INSERT INTO locations (name, city, address, phone, email)
      VALUES (?, ?, ?, ?, ?)
    `;

    const [result] = await connection.execute(query, [name, city, address, phone, email]);

    res.status(201).json({
      id: result.insertId,
      message: 'Location added successfully'
    });
  } catch (error) {
    console.error('Error adding location:', error);
    res.status(500).json({ error: 'Failed to add location' });
  }
});

// Update location
app.put('/api/locations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, city, address, phone, email, status } = req.body;

    const query = `
      UPDATE locations SET 
        name = ?, city = ?, address = ?, phone = ?, email = ?, status = ?
      WHERE id = ?
    `;

    const [result] = await connection.execute(query, [name, city, address, phone, email, status, id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Location not found' });
    }

    res.json({ message: 'Location updated successfully' });
  } catch (error) {
    console.error('Error updating location:', error);
    res.status(500).json({ error: 'Failed to update location' });
  }
});

// Delete location
app.delete('/api/locations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await connection.execute('DELETE FROM locations WHERE id = ?', [id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Location not found' });
    }
    
    res.json({ message: 'Location deleted successfully' });
  } catch (error) {
    console.error('Error deleting location:', error);
    res.status(500).json({ error: 'Failed to delete location' });
  }
});

// Get vehicles by location
app.get('/api/locations/:id/vehicles', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await connection.execute(`
      SELECT v.*, l.name as location_name, l.city as location_city
      FROM vehicles v
      LEFT JOIN locations l ON v.location_id = l.id
      WHERE v.location_id = ?
      ORDER BY v.make, v.model
    `, [id]);
    
    res.json(rows);
  } catch (error) {
    console.error('Error fetching vehicles by location:', error);
    res.status(500).json({ error: 'Failed to fetch vehicles by location' });
  }
});

// Customer Routes

// Get all customers with filtering
app.get('/api/customers', async (req, res) => {
  try {
    const { 
      search,
      status,
      city,
      min_rentals,
      max_rentals,
      segment_id
    } = req.query;

    let query = `
      SELECT c.*, cs.name as segment_name, cs.color as segment_color
      FROM customers c
      LEFT JOIN customer_segments cs ON c.segment_id = cs.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ' AND (c.first_name LIKE ? OR c.last_name LIKE ? OR c.email LIKE ? OR c.phone LIKE ? OR c.id_number LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
    }

    if (status) {
      query += ' AND c.status = ?';
      params.push(status);
    }

    if (city) {
      query += ' AND c.city = ?';
      params.push(city);
    }

    if (min_rentals) {
      query += ' AND c.total_rentals >= ?';
      params.push(min_rentals);
    }

    if (max_rentals) {
      query += ' AND c.total_rentals <= ?';
      params.push(max_rentals);
    }

    if (segment_id) {
      query += ' AND c.segment_id = ?';
      params.push(segment_id);
    }

    query += ' ORDER BY c.created_at DESC';

    const [rows] = await connection.execute(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching customers:', error);
    res.status(500).json({ error: 'Failed to fetch customers' });
  }
});

// Get customer by ID
app.get('/api/customers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await connection.execute('SELECT * FROM customers WHERE id = ?', [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching customer:', error);
    res.status(500).json({ error: 'Failed to fetch customer' });
  }
});

// Add new customer
app.post('/api/customers', async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      phone,
      date_of_birth,
      id_number,
      license_number,
      license_expiry,
      address,
      city,
      postal_code,
      emergency_contact_name,
      emergency_contact_phone,
      notes
    } = req.body;

    const query = `
      INSERT INTO customers (
        first_name, last_name, email, phone, date_of_birth, id_number,
        license_number, license_expiry, address, city, postal_code,
        emergency_contact_name, emergency_contact_phone, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await connection.execute(query, [
      first_name, last_name, email, phone, date_of_birth, id_number,
      license_number, license_expiry, address, city, postal_code,
      emergency_contact_name, emergency_contact_phone, notes
    ]);

    res.status(201).json({
      id: result.insertId,
      message: 'Customer added successfully'
    });
  } catch (error) {
    console.error('Error adding customer:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ error: 'Customer with this email, ID number, or license number already exists' });
    } else {
      res.status(500).json({ error: 'Failed to add customer' });
    }
  }
});

// Update customer
app.put('/api/customers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      first_name,
      last_name,
      email,
      phone,
      date_of_birth,
      id_number,
      license_number,
      license_expiry,
      address,
      city,
      postal_code,
      emergency_contact_name,
      emergency_contact_phone,
      status,
      notes
    } = req.body;

    const query = `
      UPDATE customers SET 
        first_name = ?, last_name = ?, email = ?, phone = ?, date_of_birth = ?,
        id_number = ?, license_number = ?, license_expiry = ?, address = ?,
        city = ?, postal_code = ?, emergency_contact_name = ?, emergency_contact_phone = ?,
        status = ?, notes = ?
      WHERE id = ?
    `;

    const [result] = await connection.execute(query, [
      first_name, last_name, email, phone, date_of_birth, id_number,
      license_number, license_expiry, address, city, postal_code,
      emergency_contact_name, emergency_contact_phone, status, notes, id
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    res.json({ message: 'Customer updated successfully' });
  } catch (error) {
    console.error('Error updating customer:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ error: 'Customer with this email, ID number, or license number already exists' });
    } else {
      res.status(500).json({ error: 'Failed to update customer' });
    }
  }
});

// Delete customer
app.delete('/api/customers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await connection.execute('DELETE FROM customers WHERE id = ?', [id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    
    res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    console.error('Error deleting customer:', error);
    res.status(500).json({ error: 'Failed to delete customer' });
  }
});

// Get customer filter options
app.get('/api/customers/filters/options', async (req, res) => {
  try {
    const [statuses] = await connection.execute('SELECT DISTINCT status FROM customers ORDER BY status');
    const [cities] = await connection.execute('SELECT DISTINCT city FROM customers ORDER BY city');
    const [segments] = await connection.execute('SELECT id, name, color FROM customer_segments WHERE is_active = TRUE ORDER BY name');

    res.json({
      statuses: statuses.map(row => row.status),
      cities: cities.map(row => row.city),
      segments: segments.map(row => ({ id: row.id, name: row.name, color: row.color }))
    });
  } catch (error) {
    console.error('Error fetching filter options:', error);
    res.status(500).json({ error: 'Failed to fetch filter options' });
  }
});

// Müşteri Segmentasyonu API Endpoint'leri

// Tüm segmentleri getir
app.get('/api/customer-segments', async (req, res) => {
  try {
    const [rows] = await connection.execute('SELECT * FROM customer_segments ORDER BY created_at DESC');
    
    // Criteria alanını string olarak döndür
    const segments = rows.map(row => ({
      ...row,
      criteria: typeof row.criteria === 'string' ? row.criteria : JSON.stringify(row.criteria)
    }));
    
    res.json(segments);
  } catch (error) {
    console.error('Segmentler getirilirken hata:', error);
    res.status(500).json({ error: 'Segmentler getirilemedi' });
  }
});

// Segment oluştur
app.post('/api/customer-segments', async (req, res) => {
  try {
    const { name, description, criteria, color } = req.body;
    
    const query = `
      INSERT INTO customer_segments (name, description, criteria, color) 
      VALUES (?, ?, ?, ?)
    `;
    
    const [result] = await connection.execute(query, [
      name, 
      description, 
      JSON.stringify(criteria), 
      color || '#3B82F6'
    ]);
    
    res.status(201).json({ 
      id: result.insertId, 
      message: 'Segment başarıyla oluşturuldu' 
    });
  } catch (error) {
    console.error('Segment oluşturulurken hata:', error);
    res.status(500).json({ error: 'Segment oluşturulamadı' });
  }
});

// Segment güncelle
app.put('/api/customer-segments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, criteria, color, is_active } = req.body;
    
    const query = `
      UPDATE customer_segments 
      SET name = ?, description = ?, criteria = ?, color = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    
    await connection.execute(query, [
      name, 
      description, 
      JSON.stringify(criteria), 
      color, 
      is_active, 
      id
    ]);
    
    res.json({ message: 'Segment başarıyla güncellendi' });
  } catch (error) {
    console.error('Segment güncellenirken hata:', error);
    res.status(500).json({ error: 'Segment güncellenemedi' });
  }
});

// Segment sil
app.delete('/api/customer-segments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    await connection.execute('DELETE FROM customer_segments WHERE id = ?', [id]);
    
    res.json({ message: 'Segment başarıyla silindi' });
  } catch (error) {
    console.error('Segment silinirken hata:', error);
    res.status(500).json({ error: 'Segment silinemedi' });
  }
});

// Müşterileri segmentlere göre getir
app.get('/api/customers/by-segment/:segmentId', async (req, res) => {
  try {
    const { segmentId } = req.params;
    
    const query = `
      SELECT c.*, cs.name as segment_name, cs.color as segment_color
      FROM customers c
      LEFT JOIN customer_segments cs ON c.segment_id = cs.id
      WHERE c.segment_id = ?
      ORDER BY c.created_at DESC
    `;
    
    const [rows] = await connection.execute(query, [segmentId]);
    res.json(rows);
  } catch (error) {
    console.error('Segment müşterileri getirilirken hata:', error);
    res.status(500).json({ error: 'Segment müşterileri getirilemedi' });
  }
});

// Müşteri segment analizi
app.get('/api/customer-segments/analytics', async (req, res) => {
  try {
    // Segment bazında müşteri sayıları
    const [segmentStats] = await connection.execute(`
      SELECT 
        cs.id,
        cs.name,
        cs.color,
        COUNT(c.id) as customer_count,
        AVG(c.total_spent) as avg_spent,
        AVG(c.total_rentals) as avg_rentals
      FROM customer_segments cs
      LEFT JOIN customers c ON cs.id = c.segment_id
      WHERE cs.is_active = TRUE
      GROUP BY cs.id, cs.name, cs.color
      ORDER BY customer_count DESC
    `);
    
    // Criteria alanını string olarak döndür
    const processedStats = segmentStats.map(stat => ({
      ...stat,
      criteria: typeof stat.criteria === 'string' ? stat.criteria : JSON.stringify(stat.criteria)
    }));

    // Toplam müşteri sayısı
    const [totalCustomers] = await connection.execute('SELECT COUNT(*) as total FROM customers');
    
    // Segment dağılımı
    const [segmentDistribution] = await connection.execute(`
      SELECT 
        cs.name,
        COUNT(c.id) as count,
        ROUND((COUNT(c.id) / (SELECT COUNT(*) FROM customers)) * 100, 2) as percentage
      FROM customer_segments cs
      LEFT JOIN customers c ON cs.id = c.segment_id
      WHERE cs.is_active = TRUE
      GROUP BY cs.id, cs.name
      ORDER BY count DESC
    `);

    res.json({
      segmentStats: processedStats,
      totalCustomers: totalCustomers[0].total,
      segmentDistribution
    });
  } catch (error) {
    console.error('Segment analizi getirilirken hata:', error);
    res.status(500).json({ error: 'Segment analizi getirilemedi' });
  }
});

// Otomatik segment atama
app.post('/api/customer-segments/auto-assign', async (req, res) => {
  try {
    // Önce tüm aktif segmentleri getir
    const [segments] = await connection.execute('SELECT * FROM customer_segments WHERE is_active = TRUE');
    
    let assignedCount = 0;
    
    for (const segment of segments) {
      const criteria = JSON.parse(segment.criteria);
      
      let query = 'UPDATE customers SET segment_id = ? WHERE 1=1';
      const params = [segment.id];
      
      // Kiralama sıklığı kriteri
      if (criteria.min_rentals) {
        query += ' AND total_rentals >= ?';
        params.push(criteria.min_rentals);
      }
      if (criteria.max_rentals) {
        query += ' AND total_rentals <= ?';
        params.push(criteria.max_rentals);
      }
      
      // Harcama tutarı kriteri
      if (criteria.min_spent) {
        query += ' AND total_spent >= ?';
        params.push(criteria.min_spent);
      }
      if (criteria.max_spent) {
        query += ' AND total_spent <= ?';
        params.push(criteria.max_spent);
      }
      
      // Şehir kriteri
      if (criteria.cities && criteria.cities.length > 0) {
        query += ' AND city IN (' + criteria.cities.map(() => '?').join(',') + ')';
        params.push(...criteria.cities);
      }
      
      // Durum kriteri
      if (criteria.status) {
        query += ' AND status = ?';
        params.push(criteria.status);
      }
      
      const [result] = await connection.execute(query, params);
      assignedCount += result.affectedRows;
    }
    
    res.json({ 
      message: `${assignedCount} müşteri segmentlere atandı`,
      assignedCount 
    });
  } catch (error) {
    console.error('Otomatik segment atama hatası:', error);
    res.status(500).json({ error: 'Otomatik segment atama başarısız' });
  }
});

// Booking Routes

// Debug endpoint to check booking conflicts
app.get('/api/debug/bookings/:vehicle_id', async (req, res) => {
  try {
    const { vehicle_id } = req.params;
    const { pickup_date, return_date, exclude_id } = req.query;
    
    const [allBookings] = await connection.execute(`
      SELECT id, pickup_date, return_date, status, customer_id, vehicle_id
      FROM bookings 
      WHERE vehicle_id = ? 
      ORDER BY pickup_date
    `, [vehicle_id]);
    
    let conflictingBookings = [];
    if (pickup_date && return_date) {
      const excludeCondition = exclude_id ? `AND id != ${exclude_id}` : '';
      const [conflicts] = await connection.execute(`
        SELECT id, pickup_date, return_date, status
        FROM bookings 
        WHERE vehicle_id = ? 
          ${excludeCondition}
          AND status IN ('Pending', 'Confirmed', 'Active')
          AND NOT (return_date < ? OR pickup_date > ?)
      `, [vehicle_id, pickup_date, return_date]);
      conflictingBookings = conflicts;
    }
    
    res.json({
      vehicle_id,
      test_dates: { pickup_date, return_date, exclude_id },
      all_bookings: allBookings,
      conflicting_bookings: conflictingBookings
    });
  } catch (error) {
    console.error('Error debugging bookings:', error);
    res.status(500).json({ error: 'Failed to debug bookings' });
  }
});

// Debug endpoint to check specific booking
app.get('/api/debug/booking/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const [booking] = await connection.execute(`
      SELECT * FROM bookings WHERE id = ?
    `, [id]);
    
    if (booking.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    const bookingData = booking[0];
    
    // Check for conflicts with this booking's dates
    const [conflictingBookings] = await connection.execute(`
      SELECT id, pickup_date, return_date, status
      FROM bookings 
      WHERE vehicle_id = ? 
        AND id != ?
        AND status IN ('Pending', 'Confirmed', 'Active')
        AND NOT (return_date < ? OR pickup_date > ?)
    `, [bookingData.vehicle_id, id, bookingData.pickup_date, bookingData.return_date]);
    
    res.json({
      booking: bookingData,
      conflicting_bookings: conflictingBookings
    });
  } catch (error) {
    console.error('Error debugging booking:', error);
    res.status(500).json({ error: 'Failed to debug booking' });
  }
});

// Çakışma tespit ve raporlama endpoint'i
app.get('/api/bookings/conflicts', async (req, res) => {
  try {
    // Aynı araç çakışmaları
    const [vehicleConflicts] = await connection.execute(`
      SELECT 
        b1.id as booking1_id,
        b1.customer_id as customer1_id,
        c1.first_name as customer1_first_name,
        c1.last_name as customer1_last_name,
        b1.pickup_date as pickup1_date,
        b1.return_date as return1_date,
        b1.status as status1,
        
        b2.id as booking2_id,
        b2.customer_id as customer2_id,
        c2.first_name as customer2_first_name,
        c2.last_name as customer2_last_name,
        b2.pickup_date as pickup2_date,
        b2.return_date as return2_date,
        b2.status as status2,
        
        v1.license_plate,
        v1.make,
        v1.model,
        v1.id as vehicle_id
        
      FROM bookings b1
      JOIN bookings b2 ON b1.vehicle_id = b2.vehicle_id AND b1.id < b2.id
      JOIN vehicles v1 ON b1.vehicle_id = v1.id
      JOIN customers c1 ON b1.customer_id = c1.id
      JOIN customers c2 ON b2.customer_id = c2.id
      WHERE b1.status IN ('Pending', 'Confirmed', 'Active')
        AND b2.status IN ('Pending', 'Confirmed', 'Active')
        AND (
          -- Rezervasyon 1 rezervasyon 2'nin içinde başlıyor
          (b1.pickup_date <= b2.pickup_date AND b1.return_date >= b2.pickup_date)
          OR
          -- Rezervasyon 1 rezervasyon 2'nin içinde bitiyor
          (b1.pickup_date <= b2.return_date AND b1.return_date >= b2.return_date)
          OR
          -- Rezervasyon 1 rezervasyon 2'yi tamamen kapsıyor
          (b1.pickup_date <= b2.pickup_date AND b1.return_date >= b2.return_date)
          OR
          -- Rezervasyon 2 rezervasyon 1'i tamamen kapsıyor
          (b2.pickup_date <= b1.pickup_date AND b2.return_date >= b1.return_date)
        )
      ORDER BY v1.license_plate, b1.pickup_date
    `);

    // Plaka bazlı çakışmalar
    const [licensePlateConflicts] = await connection.execute(`
      SELECT 
        b1.id as booking1_id,
        b1.customer_id as customer1_id,
        c1.first_name as customer1_first_name,
        c1.last_name as customer1_last_name,
        b1.pickup_date as pickup1_date,
        b1.return_date as return1_date,
        b1.status as status1,
        v1.id as vehicle1_id,
        
        b2.id as booking2_id,
        b2.customer_id as customer2_id,
        c2.first_name as customer2_first_name,
        c2.last_name as customer2_last_name,
        b2.pickup_date as pickup2_date,
        b2.return_date as return2_date,
        b2.status as status2,
        v2.id as vehicle2_id,
        
        v1.license_plate,
        v1.make,
        v1.model
        
      FROM bookings b1
      JOIN vehicles v1 ON b1.vehicle_id = v1.id
      JOIN vehicles v2 ON v1.license_plate = v2.license_plate AND v1.id != v2.id
      JOIN bookings b2 ON b2.vehicle_id = v2.id AND b1.id != b2.id
      JOIN customers c1 ON b1.customer_id = c1.id
      JOIN customers c2 ON b2.customer_id = c2.id
      WHERE b1.status IN ('Pending', 'Confirmed', 'Active')
        AND b2.status IN ('Pending', 'Confirmed', 'Active')
        AND (
          -- Rezervasyon 1 rezervasyon 2'nin içinde başlıyor
          (b1.pickup_date <= b2.pickup_date AND b1.return_date >= b2.pickup_date)
          OR
          -- Rezervasyon 1 rezervasyon 2'nin içinde bitiyor
          (b1.pickup_date <= b2.return_date AND b1.return_date >= b2.return_date)
          OR
          -- Rezervasyon 1 rezervasyon 2'yi tamamen kapsıyor
          (b1.pickup_date <= b2.pickup_date AND b1.return_date >= b2.return_date)
          OR
          -- Rezervasyon 2 rezervasyon 1'i tamamen kapsıyor
          (b2.pickup_date <= b1.pickup_date AND b2.return_date >= b1.return_date)
        )
      ORDER BY v1.license_plate, b1.pickup_date
    `);

    res.json({
      vehicle_conflicts: vehicleConflicts,
      license_plate_conflicts: licensePlateConflicts,
      total_conflicts: vehicleConflicts.length + licensePlateConflicts.length,
      summary: {
        same_vehicle_conflicts: vehicleConflicts.length,
        license_plate_conflicts: licensePlateConflicts.length,
        needs_attention: vehicleConflicts.length + licensePlateConflicts.length > 0
      }
    });
  } catch (error) {
    console.error('Error detecting conflicts:', error);
    res.status(500).json({ error: 'Failed to detect conflicts' });
  }
});

// Otomatik çakışma çözümü endpoint'i
app.post('/api/bookings/resolve-conflicts', async (req, res) => {
  try {
    const { auto_cancel_pending = true } = req.body;
    let resolvedCount = 0;

    if (auto_cancel_pending) {
      // Pending durumundaki çakışan rezervasyonları iptal et
      const [pendingConflicts] = await connection.execute(`
        SELECT DISTINCT b1.id as booking_id
        FROM bookings b1
        JOIN bookings b2 ON b1.vehicle_id = b2.vehicle_id AND b1.id != b2.id
        WHERE b1.status = 'Pending'
          AND b2.status IN ('Confirmed', 'Active')
          AND NOT (b1.return_date < b2.pickup_date OR b1.pickup_date > b2.return_date)
      `);

      for (const conflict of pendingConflicts) {
        await connection.execute(
          'UPDATE bookings SET status = "Cancelled" WHERE id = ?',
          [conflict.booking_id]
        );
        resolvedCount++;
      }
    }

    res.json({
      message: `${resolvedCount} çakışma otomatik olarak çözüldü`,
      resolved_count: resolvedCount,
      auto_cancel_enabled: auto_cancel_pending
    });
  } catch (error) {
    console.error('Error resolving conflicts:', error);
    res.status(500).json({ error: 'Failed to resolve conflicts' });
  }
});

// Get all bookings with filtering
app.get('/api/bookings', async (req, res) => {
  try {
    const { 
      search,
      status,
      payment_status,
      customer_id,
      vehicle_id,
      pickup_date,
      return_date
    } = req.query;

    let query = `
      SELECT 
        b.*,
        c.first_name as customer_first_name,
        c.last_name as customer_last_name,
        c.email as customer_email,
        c.phone as customer_phone,
        v.make as vehicle_make,
        v.model as vehicle_model,
        v.license_plate as vehicle_license_plate,
        v.color as vehicle_color,
        pl.name as pickup_location_name,
        pl.city as pickup_location_city,
        rl.name as return_location_name,
        rl.city as return_location_city
      FROM bookings b
      LEFT JOIN customers c ON b.customer_id = c.id
      LEFT JOIN vehicles v ON b.vehicle_id = v.id
      LEFT JOIN locations pl ON b.pickup_location_id = pl.id
      LEFT JOIN locations rl ON b.return_location_id = rl.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ' AND (c.first_name LIKE ? OR c.last_name LIKE ? OR c.email LIKE ? OR v.license_plate LIKE ? OR v.make LIKE ? OR v.model LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
    }

    if (status) {
      query += ' AND b.status = ?';
      params.push(status);
    }

    if (payment_status) {
      query += ' AND b.payment_status = ?';
      params.push(payment_status);
    }

    if (customer_id) {
      query += ' AND b.customer_id = ?';
      params.push(customer_id);
    }

    if (vehicle_id) {
      query += ' AND b.vehicle_id = ?';
      params.push(vehicle_id);
    }

    if (pickup_date) {
      query += ' AND DATE(b.pickup_date) = ?';
      params.push(pickup_date);
    }

    if (return_date) {
      query += ' AND DATE(b.return_date) = ?';
      params.push(return_date);
    }

    query += ' ORDER BY b.created_at DESC';

    const [rows] = await connection.execute(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// Get booking by ID
app.get('/api/bookings/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await connection.execute(`
      SELECT 
        b.*,
        c.first_name as customer_first_name,
        c.last_name as customer_last_name,
        c.email as customer_email,
        c.phone as customer_phone,
        v.make as vehicle_make,
        v.model as vehicle_model,
        v.license_plate as vehicle_license_plate,
        v.color as vehicle_color,
        pl.name as pickup_location_name,
        pl.city as pickup_location_city,
        rl.name as return_location_name,
        rl.city as return_location_city
      FROM bookings b
      LEFT JOIN customers c ON b.customer_id = c.id
      LEFT JOIN vehicles v ON b.vehicle_id = v.id
      LEFT JOIN locations pl ON b.pickup_location_id = pl.id
      LEFT JOIN locations rl ON b.return_location_id = rl.id
      WHERE b.id = ?
    `, [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
});

// Add new booking
app.post('/api/bookings', async (req, res) => {
  try {
    const {
      customer_id,
      vehicle_id,
      pickup_location_id,
      return_location_id,
      pickup_date,
      return_date,
      daily_rate,
      deposit_amount,
      payment_method,
      notes
    } = req.body;

    // Gelişmiş validasyon kontrolleri
    const validationErrors = [];

    // Tarih validasyonu
    const pickup = new Date(pickup_date);
    const return_date_obj = new Date(return_date);
    
    if (pickup >= return_date_obj) {
      validationErrors.push('Alış tarihi teslim tarihinden önce olmalıdır');
    }

    if (pickup < new Date()) {
      validationErrors.push('Alış tarihi geçmiş bir tarih olamaz');
    }

    // Süre validasyonu (maksimum 90 gün)
    const totalDays = Math.ceil((return_date_obj - pickup) / (1000 * 60 * 60 * 24));
    if (totalDays > 90) {
      validationErrors.push('Rezervasyon süresi maksimum 90 gün olabilir');
    }

    if (totalDays < 1) {
      validationErrors.push('Rezervasyon süresi en az 1 gün olmalıdır');
    }

    if (validationErrors.length > 0) {
      return res.status(400).json({ 
        error: 'Validasyon hatası',
        details: validationErrors
      });
    }

    const totalAmount = totalDays * daily_rate;

    // ÖNEMLİ: Aynı plakaya sahip araçlar için tarih çakışması kontrolü
    // Bu kontrol, aynı plakaya sahip farklı araçların aynı tarihlerde kiralanmasını önler
    // Önce hedef aracın plakasını al, sonra o plakaya sahip tüm araçların rezervasyonlarını kontrol et
    // Geliştirilmiş çakışma tespiti: öncesinde başlayan ama yine aynı kapsam içinde olan tarihler de dahil
    const [conflictingBookings] = await connection.execute(`
      SELECT 
        b.id, 
        b.pickup_date, 
        b.return_date, 
        b.status, 
        v.license_plate,
        c.first_name as customer_first_name,
        c.last_name as customer_last_name
      FROM bookings b
      JOIN vehicles v ON b.vehicle_id = v.id
      JOIN vehicles target_vehicle ON target_vehicle.id = ?
      LEFT JOIN customers c ON b.customer_id = c.id
      WHERE v.license_plate = target_vehicle.license_plate
        AND b.status IN ('Pending', 'Confirmed', 'Active')
        AND (
          -- Yeni rezervasyon mevcut rezervasyonun içinde başlıyor
          (b.pickup_date <= ? AND b.return_date >= ?)
          OR
          -- Yeni rezervasyon mevcut rezervasyonun içinde bitiyor
          (b.pickup_date <= ? AND b.return_date >= ?)
          OR
          -- Yeni rezervasyon mevcut rezervasyonu tamamen kapsıyor
          (b.pickup_date >= ? AND b.return_date <= ?)
          OR
          -- Mevcut rezervasyon yeni rezervasyonu tamamen kapsıyor
          (b.pickup_date <= ? AND b.return_date >= ?)
        )
    `, [vehicle_id, pickup_date, pickup_date, return_date, return_date, pickup_date, return_date, pickup_date, return_date]);

    if (conflictingBookings.length > 0) {
      // Çakışan rezervasyonları detaylı olarak göster
      const conflictDetails = conflictingBookings.map(booking => {
        const pickupDate = new Date(booking.pickup_date).toLocaleDateString('tr-TR');
        const returnDate = new Date(booking.return_date).toLocaleDateString('tr-TR');
        const customerName = `${booking.customer_first_name} ${booking.customer_last_name}`;
        return `Rezervasyon #${booking.id}: ${customerName} - ${pickupDate} ile ${returnDate} arası (${booking.status})`;
      }).join('\n');

      // Alternatif araç önerileri
      const [alternativeVehicles] = await connection.execute(`
        SELECT v.id, v.make, v.model, v.license_plate, v.daily_rate, v.color, v.status,
               l.name as location_name, l.city as location_city
        FROM vehicles v
        LEFT JOIN locations l ON v.location_id = l.id
        WHERE v.status = 'Available'
          AND v.id != ?
          AND v.daily_rate <= ?
        ORDER BY v.daily_rate ASC
        LIMIT 5
      `, [vehicle_id, daily_rate * 1.2]); // %20 daha pahalıya kadar öner

      // Alternatif tarih önerileri
      const alternativeDates = [];
      const originalPickup = new Date(pickup_date);
      const originalReturn = new Date(return_date);
      
      // Önceki ve sonraki hafta önerileri
      for (let i = -7; i <= 7; i += 7) {
        if (i === 0) continue;
        const newPickup = new Date(originalPickup);
        newPickup.setDate(newPickup.getDate() + i);
        const newReturn = new Date(originalReturn);
        newReturn.setDate(newReturn.getDate() + i);
        
        if (newPickup >= new Date()) {
          alternativeDates.push({
            pickup_date: newPickup.toISOString().split('T')[0],
            return_date: newReturn.toISOString().split('T')[0],
            days_offset: i
          });
        }
      }

      return res.status(400).json({ 
        error: `Aynı plakaya sahip araçlar için seçilen tarihler arasında zaten bir rezervasyon mevcut!\n\nÇakışan rezervasyonlar:\n${conflictDetails}`,
        conflicting_bookings: conflictingBookings.map(booking => ({
          id: booking.id,
          pickup_date: booking.pickup_date,
          return_date: booking.return_date,
          status: booking.status,
          license_plate: booking.license_plate,
          customer_name: `${booking.customer_first_name} ${booking.customer_last_name}`
        })),
        suggestions: {
          alternative_vehicles: alternativeVehicles.map(vehicle => ({
            id: vehicle.id,
            make: vehicle.make,
            model: vehicle.model,
            license_plate: vehicle.license_plate,
            daily_rate: vehicle.daily_rate,
            color: vehicle.color,
            location: `${vehicle.location_name} (${vehicle.location_city})`
          })),
          alternative_dates: alternativeDates.slice(0, 3), // En fazla 3 alternatif tarih
          message: 'Alternatif araçlar veya tarihler önerilir'
        }
      });
    }

    const query = `
      INSERT INTO bookings (
        customer_id, vehicle_id, pickup_location_id, return_location_id,
        pickup_date, return_date, total_days, daily_rate, total_amount,
        deposit_amount, payment_method, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await connection.execute(query, [
      customer_id, vehicle_id, pickup_location_id, return_location_id,
      pickup_date, return_date, totalDays, daily_rate, totalAmount,
      deposit_amount || 0, payment_method || 'Cash', notes
    ]);

    // Update vehicle status to 'Rented' and location to pickup_location
    await connection.execute('UPDATE vehicles SET status = ?, location_id = ? WHERE id = ?', 
      ['Rented', pickup_location_id, vehicle_id]);

    // Update customer total_rentals and total_spent
    await connection.execute(`
      UPDATE customers 
      SET total_rentals = total_rentals + 1, 
          total_spent = total_spent + ? 
      WHERE id = ?
    `, [totalAmount, customer_id]);

    res.status(201).json({
      id: result.insertId,
      message: 'Booking created successfully',
      total_days: totalDays,
      total_amount: totalAmount
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

// Update booking
app.put('/api/bookings/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      customer_id,
      vehicle_id,
      pickup_location_id,
      return_location_id,
      pickup_date,
      return_date,
      daily_rate,
      deposit_amount,
      status,
      payment_status,
      payment_method,
      notes
    } = req.body;

    // Get current booking to calculate differences
    const [currentBooking] = await connection.execute('SELECT * FROM bookings WHERE id = ?', [id]);
    if (currentBooking.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const oldTotalAmount = currentBooking[0].total_amount;
    const oldVehicleId = currentBooking[0].vehicle_id;
    const oldCustomerId = currentBooking[0].customer_id;
    const oldStatus = currentBooking[0].status;

    // Calculate new total days and amount
    const pickup = new Date(pickup_date);
    const return_date_obj = new Date(return_date);
    const totalDays = Math.ceil((return_date_obj - pickup) / (1000 * 60 * 60 * 24));
    const totalAmount = totalDays * daily_rate;

    // ÖNEMLİ: Aynı plakaya sahip araçlar için tarih çakışması kontrolü (güncelleme sırasında)
    // Bu kontrol, aynı plakaya sahip farklı araçların aynı tarihlerde kiralanmasını önler
    // Mevcut rezervasyonu hariç tutarak kontrol yapar
    // Geliştirilmiş çakışma tespiti: öncesinde başlayan ama yine aynı kapsam içinde olan tarihler de dahil
    const [conflictingBookings] = await connection.execute(`
      SELECT 
        b.id, 
        b.pickup_date, 
        b.return_date, 
        b.status, 
        v.license_plate,
        c.first_name as customer_first_name,
        c.last_name as customer_last_name
      FROM bookings b
      JOIN vehicles v ON b.vehicle_id = v.id
      JOIN vehicles target_vehicle ON target_vehicle.id = ?
      LEFT JOIN customers c ON b.customer_id = c.id
      WHERE v.license_plate = target_vehicle.license_plate
        AND b.id != ?
        AND b.status IN ('Pending', 'Confirmed', 'Active')
        AND (
          -- Yeni rezervasyon mevcut rezervasyonun içinde başlıyor
          (b.pickup_date <= ? AND b.return_date >= ?)
          OR
          -- Yeni rezervasyon mevcut rezervasyonun içinde bitiyor
          (b.pickup_date <= ? AND b.return_date >= ?)
          OR
          -- Yeni rezervasyon mevcut rezervasyonu tamamen kapsıyor
          (b.pickup_date >= ? AND b.return_date <= ?)
          OR
          -- Mevcut rezervasyon yeni rezervasyonu tamamen kapsıyor
          (b.pickup_date <= ? AND b.return_date >= ?)
        )
    `, [vehicle_id, id, pickup_date, pickup_date, return_date, return_date, pickup_date, return_date, pickup_date, return_date]);

    if (conflictingBookings.length > 0) {
      // Çakışan rezervasyonları detaylı olarak göster
      const conflictDetails = conflictingBookings.map(booking => {
        const pickupDate = new Date(booking.pickup_date).toLocaleDateString('tr-TR');
        const returnDate = new Date(booking.return_date).toLocaleDateString('tr-TR');
        const customerName = `${booking.customer_first_name} ${booking.customer_last_name}`;
        return `Rezervasyon #${booking.id}: ${customerName} - ${pickupDate} ile ${returnDate} arası (${booking.status})`;
      }).join('\n');

      return res.status(400).json({ 
        error: `Aynı plakaya sahip araçlar için seçilen tarihler arasında zaten bir rezervasyon mevcut!\n\nÇakışan rezervasyonlar:\n${conflictDetails}`,
        conflicting_bookings: conflictingBookings.map(booking => ({
          id: booking.id,
          pickup_date: booking.pickup_date,
          return_date: booking.return_date,
          status: booking.status,
          license_plate: booking.license_plate,
          customer_name: `${booking.customer_first_name} ${booking.customer_last_name}`
        }))
      });
    }

    const query = `
      UPDATE bookings SET 
        customer_id = ?, vehicle_id = ?, pickup_location_id = ?, return_location_id = ?,
        pickup_date = ?, return_date = ?, total_days = ?, daily_rate = ?, total_amount = ?,
        deposit_amount = ?, status = ?, payment_status = ?, payment_method = ?, notes = ?
      WHERE id = ?
    `;

    const [result] = await connection.execute(query, [
      customer_id, vehicle_id, pickup_location_id, return_location_id,
      pickup_date, return_date, totalDays, daily_rate, totalAmount,
      deposit_amount || 0, status, payment_status, payment_method || 'Cash', notes, id
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Update vehicle status and location based on booking status
    if (oldVehicleId !== vehicle_id) {
      // Set old vehicle back to Available
      await connection.execute('UPDATE vehicles SET status = ? WHERE id = ?', ['Available', oldVehicleId]);
      // Set new vehicle to Rented
      await connection.execute('UPDATE vehicles SET status = ? WHERE id = ?', ['Rented', vehicle_id]);
    } else {
      // Same vehicle, update status and location based on booking status
      if (status === 'Active') {
        // Vehicle is currently being used, update to return location
        await connection.execute('UPDATE vehicles SET status = ?, location_id = ? WHERE id = ?', 
          ['Rented', return_location_id, vehicle_id]);
      } else if (status === 'Completed') {
        // Vehicle is returned, update to return location and set as available
        await connection.execute('UPDATE vehicles SET status = ?, location_id = ? WHERE id = ?', 
          ['Available', return_location_id, vehicle_id]);
      } else if (status === 'Cancelled') {
        // Booking cancelled, vehicle back to pickup location and available
        await connection.execute('UPDATE vehicles SET status = ?, location_id = ? WHERE id = ?', 
          ['Available', pickup_location_id, vehicle_id]);
      } else {
        // Pending/Confirmed - vehicle stays at pickup location but status is Rented
        await connection.execute('UPDATE vehicles SET status = ?, location_id = ? WHERE id = ?', 
          ['Rented', pickup_location_id, vehicle_id]);
      }
    }

    // Update customer totals if changed
    if (oldCustomerId !== customer_id || oldTotalAmount !== totalAmount) {
      // Subtract from old customer
      await connection.execute(`
        UPDATE customers 
        SET total_rentals = total_rentals - 1, 
            total_spent = total_spent - ? 
        WHERE id = ?
      `, [oldTotalAmount, oldCustomerId]);

      // Add to new customer
      await connection.execute(`
        UPDATE customers 
        SET total_rentals = total_rentals + 1, 
            total_spent = total_spent + ? 
        WHERE id = ?
      `, [totalAmount, customer_id]);
    }

    res.json({ message: 'Booking updated successfully' });
  } catch (error) {
    console.error('Error updating booking:', error);
    res.status(500).json({ error: 'Failed to update booking' });
  }
});

// Delete booking
app.delete('/api/bookings/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get booking details before deletion
    const [booking] = await connection.execute('SELECT * FROM bookings WHERE id = ?', [id]);
    if (booking.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const bookingData = booking[0];

    // Delete the booking
    const [result] = await connection.execute('DELETE FROM bookings WHERE id = ?', [id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Update vehicle status back to Available and location to pickup location
    await connection.execute('UPDATE vehicles SET status = ?, location_id = ? WHERE id = ?', 
      ['Available', bookingData.pickup_location_id, bookingData.vehicle_id]);

    // Update customer totals
    await connection.execute(`
      UPDATE customers 
      SET total_rentals = total_rentals - 1, 
          total_spent = total_spent - ? 
      WHERE id = ?
    `, [bookingData.total_amount, bookingData.customer_id]);
    
    res.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    console.error('Error deleting booking:', error);
    res.status(500).json({ error: 'Failed to delete booking' });
  }
});

// Get booking filter options
app.get('/api/bookings/filters/options', async (req, res) => {
  try {
    const [statuses] = await connection.execute('SELECT DISTINCT status FROM bookings ORDER BY status');
    const [paymentStatuses] = await connection.execute('SELECT DISTINCT payment_status FROM bookings ORDER BY payment_status');
    const [paymentMethods] = await connection.execute('SELECT DISTINCT payment_method FROM bookings ORDER BY payment_method');
    const [customers] = await connection.execute('SELECT id, first_name, last_name, email FROM customers WHERE status = "Active" ORDER BY first_name, last_name');
    const [vehicles] = await connection.execute('SELECT id, make, model, license_plate, daily_rate FROM vehicles WHERE status = "Available" OR status = "Rented" ORDER BY make, model');
    const [locations] = await connection.execute('SELECT id, name, city FROM locations WHERE status = "Active" ORDER BY name');

    res.json({
      statuses: statuses.map(row => row.status),
      paymentStatuses: paymentStatuses.map(row => row.payment_status),
      paymentMethods: paymentMethods.map(row => row.payment_method),
      customers: customers,
      vehicles: vehicles,
      locations: locations
    });
  } catch (error) {
    console.error('Error fetching filter options:', error);
    res.status(500).json({ error: 'Failed to fetch filter options' });
  }
});

// Dashboard Routes

// Get dashboard statistics
app.get('/api/dashboard/stats', async (req, res) => {
  try {
    // Vehicle statistics
    const [vehicleStats] = await connection.execute(`
      SELECT 
        COUNT(*) as total_vehicles,
        SUM(CASE WHEN status = 'Available' THEN 1 ELSE 0 END) as available_vehicles,
        SUM(CASE WHEN status = 'Rented' THEN 1 ELSE 0 END) as rented_vehicles,
        SUM(CASE WHEN status = 'Maintenance' THEN 1 ELSE 0 END) as maintenance_vehicles,
        AVG(daily_rate) as avg_daily_rate,
        SUM(daily_rate) as total_value
      FROM vehicles
    `);

    // Customer statistics
    const [customerStats] = await connection.execute(`
      SELECT 
        COUNT(*) as total_customers,
        SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) as active_customers,
        SUM(total_rentals) as total_rentals,
        SUM(total_spent) as total_revenue,
        AVG(total_spent) as avg_customer_spent
      FROM customers
    `);

    // Booking statistics
    const [bookingStats] = await connection.execute(`
      SELECT 
        COUNT(*) as total_bookings,
        SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) as active_bookings,
        SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) as completed_bookings,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending_bookings,
        SUM(total_amount) as total_revenue,
        AVG(total_amount) as avg_booking_value,
        SUM(CASE WHEN payment_status = 'Paid' THEN total_amount ELSE 0 END) as paid_revenue,
        SUM(CASE WHEN payment_status = 'Pending' THEN total_amount ELSE 0 END) as pending_revenue
      FROM bookings
    `);

    // Location statistics
    const [locationStats] = await connection.execute(`
      SELECT 
        COUNT(*) as total_locations,
        SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) as active_locations
      FROM locations
    `);

    // Recent bookings (last 5)
    const [recentBookings] = await connection.execute(`
      SELECT 
        b.id,
        b.status,
        b.total_amount,
        b.created_at,
        c.first_name,
        c.last_name,
        v.make,
        v.model,
        v.license_plate
      FROM bookings b
      LEFT JOIN customers c ON b.customer_id = c.id
      LEFT JOIN vehicles v ON b.vehicle_id = v.id
      ORDER BY b.created_at DESC
      LIMIT 5
    `);

    // Monthly revenue (last 6 months)
    const [monthlyRevenue] = await connection.execute(`
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        SUM(total_amount) as revenue,
        COUNT(*) as bookings_count
      FROM bookings
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month DESC
    `);

    // Vehicle status distribution
    const [vehicleStatusDistribution] = await connection.execute(`
      SELECT 
        status,
        COUNT(*) as count
      FROM vehicles
      GROUP BY status
    `);

    // Top performing vehicles
    const [topVehicles] = await connection.execute(`
      SELECT 
        v.make,
        v.model,
        v.license_plate,
        v.daily_rate,
        COUNT(b.id) as booking_count,
        SUM(b.total_amount) as total_revenue
      FROM vehicles v
      LEFT JOIN bookings b ON v.id = b.vehicle_id
      GROUP BY v.id
      ORDER BY total_revenue DESC
      LIMIT 5
    `);

    // Top customers
    const [topCustomers] = await connection.execute(`
      SELECT 
        first_name,
        last_name,
        email,
        total_rentals,
        total_spent
      FROM customers
      ORDER BY total_spent DESC
      LIMIT 5
    `);

    res.json({
      vehicles: vehicleStats[0],
      customers: customerStats[0],
      bookings: bookingStats[0],
      locations: locationStats[0],
      recentBookings,
      monthlyRevenue,
      vehicleStatusDistribution,
      topVehicles,
      topCustomers
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
  }
});

// Get exchange rates
app.get('/api/dashboard/exchange-rates', async (req, res) => {
  try {
    // Using a free exchange rate API with TRY as base
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/TRY');
    const data = await response.json();
    
    // Filter for common currencies and convert to TRY rates
    const commonCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD'];
    const filteredRates = {};
    
    commonCurrencies.forEach(currency => {
      if (data.rates[currency]) {
        // Convert to TRY rate (1 TRY = X currency)
        filteredRates[currency] = data.rates[currency];
      }
    });

    // Add TRY as 1 (base currency)
    filteredRates['TRY'] = 1;

    res.json({
      base: 'TRY',
      date: data.date,
      rates: filteredRates
    });
  } catch (error) {
    console.error('Error fetching exchange rates:', error);
    // Fallback to static rates if API fails (TRY as base)
    res.json({
      base: 'TRY',
      date: new Date().toISOString().split('T')[0],
      rates: {
        USD: 0.036,  // 1 TRY = 0.036 USD
        EUR: 0.033,  // 1 TRY = 0.033 EUR
        GBP: 0.028,  // 1 TRY = 0.028 GBP
        JPY: 3.64,   // 1 TRY = 3.64 JPY
        CAD: 0.049,  // 1 TRY = 0.049 CAD
        AUD: 0.055,  // 1 TRY = 0.055 AUD
        TRY: 1       // Base currency
      }
    });
  }
});

// Get comprehensive reports
app.get('/api/reports', async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    
    // Simple revenue analysis
    const revenueQuery = `
      SELECT 
        SUM(total_amount) as total_revenue,
        SUM(CASE WHEN payment_status = 'Paid' THEN total_amount ELSE 0 END) as paid_revenue,
        SUM(CASE WHEN payment_status = 'Pending' THEN total_amount ELSE 0 END) as pending_revenue,
        COUNT(*) as total_bookings,
        AVG(total_amount) as avg_booking_value,
        COUNT(CASE WHEN status = 'Completed' THEN 1 END) as completed_bookings,
        COUNT(CASE WHEN status = 'Active' THEN 1 END) as active_bookings,
        COUNT(CASE WHEN status = 'Cancelled' THEN 1 END) as cancelled_bookings
      FROM bookings
    `;
    
    const [revenueStats] = await connection.execute(revenueQuery);

    // Vehicle Performance
    const vehicleQuery = `
      SELECT 
        v.make,
        v.model,
        v.license_plate,
        COUNT(b.id) as booking_count,
        SUM(b.total_amount) as total_revenue,
        AVG(b.total_amount) as avg_revenue_per_booking,
        SUM(b.total_days) as total_rental_days,
        AVG(b.total_days) as avg_rental_duration
      FROM vehicles v
      LEFT JOIN bookings b ON v.id = b.vehicle_id
      GROUP BY v.id, v.make, v.model, v.license_plate
      ORDER BY total_revenue DESC
      LIMIT 10
    `;
    
    const [vehicleStats] = await connection.execute(vehicleQuery);

    // Customer Analysis
    const customerQuery = `
      SELECT 
        c.first_name,
        c.last_name,
        c.email,
        COUNT(b.id) as booking_count,
        SUM(b.total_amount) as total_spent,
        AVG(b.total_amount) as avg_booking_value,
        SUM(b.total_days) as total_rental_days,
        MAX(b.created_at) as last_booking_date
      FROM customers c
      LEFT JOIN bookings b ON c.id = b.customer_id
      GROUP BY c.id, c.first_name, c.last_name, c.email
      ORDER BY total_spent DESC
      LIMIT 10
    `;
    
    const [customerStats] = await connection.execute(customerQuery);

    // Location Performance
    const locationQuery = `
      SELECT 
        l.name as location_name,
        l.city,
        COUNT(b.id) as booking_count,
        SUM(b.total_amount) as total_revenue,
        COUNT(DISTINCT b.customer_id) as unique_customers,
        COUNT(DISTINCT b.vehicle_id) as unique_vehicles
      FROM locations l
      LEFT JOIN bookings b ON l.id = b.pickup_location_id
      GROUP BY l.id, l.name, l.city
      ORDER BY total_revenue DESC
    `;
    
    const [locationStats] = await connection.execute(locationQuery);

    // Daily Revenue Trend
    const dailyRevenueQuery = `
      SELECT 
        DATE(created_at) as date,
        SUM(total_amount) as daily_revenue,
        COUNT(*) as daily_bookings,
        AVG(total_amount) as avg_booking_value
      FROM bookings 
      GROUP BY DATE(created_at)
      ORDER BY date DESC
      LIMIT 30
    `;
    
    const [dailyRevenue] = await connection.execute(dailyRevenueQuery);

    // Payment Method Analysis
    const paymentQuery = `
      SELECT 
        payment_method,
        COUNT(*) as count,
        SUM(total_amount) as total_amount,
        AVG(total_amount) as avg_amount
      FROM bookings 
      GROUP BY payment_method
      ORDER BY total_amount DESC
    `;
    
    const [paymentStats] = await connection.execute(paymentQuery);

    // Vehicle Status Distribution
    const vehicleStatusQuery = `
      SELECT 
        status,
        COUNT(*) as count
      FROM vehicles 
      GROUP BY status
      ORDER BY count DESC
    `;
    
    const [vehicleStatus] = await connection.execute(vehicleStatusQuery);

    res.json({
      period,
      dateRange: { start_date: '2024-01-01', end_date: new Date().toISOString().split('T')[0] },
      revenue: revenueStats[0],
      topVehicles: vehicleStats,
      topCustomers: customerStats,
      locationPerformance: locationStats,
      dailyRevenueTrend: dailyRevenue,
      paymentMethods: paymentStats,
      vehicleStatusDistribution: vehicleStatus
    });
  } catch (error) {
    console.error('Error fetching reports:', error);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

// Start server
async function startServer() {
  await initializeDatabase();
  
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
