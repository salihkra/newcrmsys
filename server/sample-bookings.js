const mysql = require('mysql2/promise');
require('dotenv').config();

async function insertSampleBookings() {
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

    // Clear existing bookings
    await connection.execute('DELETE FROM bookings');
    console.log('Cleared existing bookings');

    // Reset vehicle statuses to Available
    await connection.execute('UPDATE vehicles SET status = "Available"');
    console.log('Reset vehicle statuses to Available');

    // Reset customer totals
    await connection.execute('UPDATE customers SET total_rentals = 0, total_spent = 0.00');
    console.log('Reset customer totals');

    // Get available customers, vehicles, and locations
    const [customers] = await connection.execute('SELECT id FROM customers WHERE status = "Active" LIMIT 5');
    const [vehicles] = await connection.execute('SELECT id, daily_rate FROM vehicles WHERE status = "Available" LIMIT 5');
    const [locations] = await connection.execute('SELECT id FROM locations WHERE status = "Active" LIMIT 3');

    console.log(`Found ${customers.length} customers, ${vehicles.length} vehicles, ${locations.length} locations`);

    if (customers.length === 0 || vehicles.length === 0 || locations.length === 0) {
      console.log('Need at least one active customer, available vehicle, and active location');
      return;
    }

    // Sample bookings data
    const bookings = [
      {
        customer_id: customers[0].id,
        vehicle_id: vehicles[0].id,
        pickup_location_id: locations[0].id,
        return_location_id: locations[0].id,
        pickup_date: '2025-09-05 10:00:00',
        return_date: '2025-09-07 18:00:00',
        daily_rate: vehicles[0].daily_rate,
        deposit_amount: 100.00,
        status: 'Confirmed',
        payment_status: 'Paid',
        payment_method: 'Credit Card',
        notes: 'Turist müşteri, havaalanından alış'
      },
      {
        customer_id: customers[1].id,
        vehicle_id: vehicles[1].id,
        pickup_location_id: locations[1].id,
        return_location_id: locations[2].id,
        pickup_date: '2025-09-06 09:00:00',
        return_date: '2025-09-10 17:00:00',
        daily_rate: vehicles[1].daily_rate,
        deposit_amount: 150.00,
        status: 'Active',
        payment_status: 'Partial',
        payment_method: 'Cash',
        notes: 'İş seyahati, farklı şehirde teslim'
      },
      {
        customer_id: customers[2].id,
        vehicle_id: vehicles[2].id,
        pickup_location_id: locations[2].id,
        return_location_id: locations[2].id,
        pickup_date: '2025-09-08 14:00:00',
        return_date: '2025-09-09 14:00:00',
        daily_rate: vehicles[2].daily_rate,
        deposit_amount: 50.00,
        status: 'Pending',
        payment_status: 'Pending',
        payment_method: 'Bank Transfer',
        notes: 'Hafta sonu kiralama'
      },
      {
        customer_id: customers[3].id,
        vehicle_id: vehicles[3].id,
        pickup_location_id: locations[0].id,
        return_location_id: locations[1].id,
        pickup_date: '2025-09-10 08:00:00',
        return_date: '2025-09-15 20:00:00',
        daily_rate: vehicles[3].daily_rate,
        deposit_amount: 200.00,
        status: 'Confirmed',
        payment_status: 'Paid',
        payment_method: 'Online Payment',
        notes: 'Uzun süreli kiralama, turist'
      }
    ];

    // Insert bookings
    for (const booking of bookings) {
      // Calculate total days and amount
      const pickup = new Date(booking.pickup_date);
      const return_date_obj = new Date(booking.return_date);
      const totalDays = Math.ceil((return_date_obj - pickup) / (1000 * 60 * 60 * 24));
      const totalAmount = totalDays * booking.daily_rate;

      const query = `
        INSERT INTO bookings (
          customer_id, vehicle_id, pickup_location_id, return_location_id,
          pickup_date, return_date, total_days, daily_rate, total_amount,
          deposit_amount, status, payment_status, payment_method, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      await connection.execute(query, [
        booking.customer_id, booking.vehicle_id, booking.pickup_location_id, booking.return_location_id,
        booking.pickup_date, booking.return_date, totalDays, booking.daily_rate, totalAmount,
        booking.deposit_amount, booking.status, booking.payment_status, booking.payment_method, booking.notes
      ]);

      // Update vehicle status to Rented if booking is Active or Confirmed
      if (booking.status === 'Active' || booking.status === 'Confirmed') {
        await connection.execute('UPDATE vehicles SET status = ? WHERE id = ?', ['Rented', booking.vehicle_id]);
      }

      // Update customer totals
      await connection.execute(`
        UPDATE customers 
        SET total_rentals = total_rentals + 1, 
            total_spent = total_spent + ? 
        WHERE id = ?
      `, [totalAmount, booking.customer_id]);

      console.log(`Added booking: Customer ${booking.customer_id}, Vehicle ${booking.vehicle_id}, ${totalDays} days, $${totalAmount}`);
    }

    console.log(`\n✅ Successfully added ${bookings.length} sample bookings!`);

  } catch (error) {
    console.error('Error inserting sample bookings:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

insertSampleBookings();
