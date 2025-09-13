const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'crm_fleet',
  port: process.env.DB_PORT || 3306
};

const sampleVehicles = [
  {
    make: 'Toyota',
    model: 'Camry',
    year: 2022,
    license_plate: 'ABC-123',
    vin: '1HGBH41JXMN109186',
    color: 'Silver',
    fuel_type: 'Gasoline',
    transmission: 'Automatic',
    mileage: 15000,
    daily_rate: 75.00,
    status: 'Available',
    features: 'GPS Navigation, Bluetooth, Backup Camera, Heated Seats',
    image_url: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400&h=300&fit=crop'
  },
  {
    make: 'Honda',
    model: 'CR-V',
    year: 2023,
    license_plate: 'XYZ-789',
    vin: '2T1BURHE0JC123456',
    color: 'Blue',
    fuel_type: 'Gasoline',
    transmission: 'Automatic',
    mileage: 8500,
    daily_rate: 85.00,
    status: 'Available',
    features: 'All-Wheel Drive, Apple CarPlay, Android Auto, Safety Sensing Suite',
    image_url: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&h=300&fit=crop'
  },
  {
    make: 'Tesla',
    model: 'Model 3',
    year: 2023,
    license_plate: 'TES-001',
    vin: '5YJ3E1EA4PF123456',
    color: 'White',
    fuel_type: 'Electric',
    transmission: 'Automatic',
    mileage: 12000,
    daily_rate: 120.00,
    status: 'Rented',
    features: 'Autopilot, Supercharging, Glass Roof, Premium Audio',
    image_url: 'https://images.unsplash.com/photo-1536700503339-1e4b06520771?w=400&h=300&fit=crop'
  },
  {
    make: 'BMW',
    model: 'X5',
    year: 2022,
    license_plate: 'BMW-456',
    vin: '5UXCR6C54KL123456',
    color: 'Black',
    fuel_type: 'Gasoline',
    transmission: 'Automatic',
    mileage: 22000,
    daily_rate: 150.00,
    status: 'Maintenance',
    features: 'xDrive AWD, iDrive 7.0, Harman Kardon Audio, Panoramic Sunroof',
    image_url: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=400&h=300&fit=crop'
  },
  {
    make: 'Ford',
    model: 'Mustang',
    year: 2021,
    license_plate: 'MUS-789',
    vin: '1FATP8UH2K5123456',
    color: 'Red',
    fuel_type: 'Gasoline',
    transmission: 'Manual',
    mileage: 18000,
    daily_rate: 95.00,
    status: 'Available',
    features: 'V8 Engine, Performance Package, Recaro Seats, Track Apps',
    image_url: 'https://images.unsplash.com/photo-1582639510494-c80b5de9f148?w=400&h=300&fit=crop'
  }
];

async function insertSampleData() {
  let connection;
  
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('Connected to MySQL database');
    
    // Clear existing data (optional)
    await connection.execute('DELETE FROM vehicles');
    console.log('Cleared existing vehicles');
    
    // Insert sample vehicles
    for (const vehicle of sampleVehicles) {
      const query = `
        INSERT INTO vehicles (
          make, model, year, license_plate, vin, color, 
          fuel_type, transmission, mileage, daily_rate, status, features, image_url
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      
      const values = [
        vehicle.make, vehicle.model, vehicle.year, vehicle.license_plate, vehicle.vin,
        vehicle.color, vehicle.fuel_type, vehicle.transmission, vehicle.mileage,
        vehicle.daily_rate, vehicle.status, vehicle.features, vehicle.image_url
      ];
      
      await connection.execute(query, values);
      console.log(`✅ Added: ${vehicle.make} ${vehicle.model} (${vehicle.license_plate})`);
    }
    
    console.log('\n🎉 Successfully added 5 sample vehicles to the database!');
    console.log('\nSample vehicles added:');
    sampleVehicles.forEach((vehicle, index) => {
      console.log(`${index + 1}. ${vehicle.make} ${vehicle.model} - ${vehicle.status} - $${vehicle.daily_rate}/day`);
    });
    
  } catch (error) {
    console.error('Error inserting sample data:', error);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\nDatabase connection closed');
    }
  }
}

// Run the script
insertSampleData();

