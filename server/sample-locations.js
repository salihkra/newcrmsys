

const mysql = require('mysql2/promise');
require('dotenv').config();

const sampleLocations = [
  {
    name: 'Lefkoşa Merkez Şube',
    city: 'Lefkoşa',
    address: 'Atatürk Meydanı No: 15, Lefkoşa, KKTC',
    phone: '+90 392 228 1234',
    email: 'lefkosa@crmfleet.com',
    manager: 'Ahmet Yılmaz',
    capacity: 50,
    status: 'Active'
  },
  {
    name: 'Girne Liman Şube',
    city: 'Girne',
    address: 'Liman Caddesi No: 8, Girne, KKTC',
    phone: '+90 392 815 5678',
    email: 'girne@crmfleet.com',
    manager: 'Mehmet Kaya',
    capacity: 35,
    status: 'Active'
  },
  {
    name: 'Gazimağusa Marina',
    city: 'Gazimağusa',
    address: 'Marina Caddesi No: 22, Gazimağusa, KKTC',
    phone: '+90 392 366 9012',
    email: 'gazimagusa@crmfleet.com',
    manager: 'Fatma Demir',
    capacity: 40,
    status: 'Active'
  },
  {
    name: 'İskele Sahil Şube',
    city: 'İskele',
    address: 'Sahil Yolu No: 5, İskele, KKTC',
    phone: '+90 392 371 3456',
    email: 'iskele@crmfleet.com',
    manager: 'Ali Özkan',
    capacity: 25,
    status: 'Active'
  },
  {
    name: 'Güzelyurt Merkez',
    city: 'Güzelyurt',
    address: 'Merkez Caddesi No: 12, Güzelyurt, KKTC',
    phone: '+90 392 714 7890',
    email: 'guzelyurt@crmfleet.com',
    manager: 'Ayşe Çelik',
    capacity: 20,
    status: 'Active'
  },
  {
    name: 'Lefke Üniversite Şube',
    city: 'Lefke',
    address: 'Üniversite Kampüsü No: 3, Lefke, KKTC',
    phone: '+90 392 728 2345',
    email: 'lefke@crmfleet.com',
    manager: 'Hasan Yıldız',
    capacity: 30,
    status: 'Active'
  },
  {
    name: 'Dipkarpaz Sahil',
    city: 'Dipkarpaz',
    address: 'Sahil Yolu No: 7, Dipkarpaz, KKTC',
    phone: '+90 392 374 6789',
    email: 'dipkarpaz@crmfleet.com',
    manager: 'Zeynep Arslan',
    capacity: 15,
    status: 'Active'
  },
  {
    name: 'Bafra Turizm Merkezi',
    city: 'Bafra',
    address: 'Turizm Caddesi No: 18, Bafra, KKTC',
    phone: '+90 392 375 0123',
    email: 'bafra@crmfleet.com',
    manager: 'Mustafa Koç',
    capacity: 45,
    status: 'Active'
  }
];

async function insertSampleLocations() {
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

    // Clear existing locations
    await connection.execute('DELETE FROM locations');
    console.log('Cleared existing locations');

    // Insert sample locations
    for (const location of sampleLocations) {
      const query = `
        INSERT INTO locations (name, city, address, phone, email, manager, capacity, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;
      
      await connection.execute(query, [
        location.name,
        location.city,
        location.address,
        location.phone,
        location.email,
        location.manager,
        location.capacity,
        location.status
      ]);
    }

    console.log(`Successfully inserted ${sampleLocations.length} sample locations`);

    // Update some vehicles to have location_id
    const updateQuery = `
      UPDATE vehicles 
      SET location_id = CASE 
        WHEN id % 8 = 1 THEN 1
        WHEN id % 8 = 2 THEN 2
        WHEN id % 8 = 3 THEN 3
        WHEN id % 8 = 4 THEN 4
        WHEN id % 8 = 5 THEN 5
        WHEN id % 8 = 6 THEN 6
        WHEN id % 8 = 7 THEN 7
        ELSE 8
      END
    `;
    
    await connection.execute(updateQuery);
    console.log('Updated vehicles with location assignments');

  } catch (error) {
    console.error('Error inserting sample locations:', error);
  } finally {
    if (connection) {
      await connection.end();
      console.log('Database connection closed');
    }
  }
}

// Run the script
insertSampleLocations();

