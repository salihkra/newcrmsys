const mysql = require('mysql2/promise');
require('dotenv').config();

async function insertSampleCustomers() {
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

    // Clear existing customers
    await connection.execute('DELETE FROM customers');
    console.log('Cleared existing customers');

    // Sample customers data
    const customers = [
      // VIP Müşteriler - Yüksek harcama ve sık kiralama
      {
        first_name: 'Murat',
        last_name: 'Aydın',
        email: 'murat.aydin.vip@email.com',
        phone: '+90 540 555 6666',
        address: 'Lefkoşa Merkez İş Merkezi',
        city: 'Lefkoşa',
        country: 'KKTC',
        id_number: 'VIP001',
        license_number: 'KKTC-2020-001',
        license_expiry: '2025-08-20',
        date_of_birth: '1980-05-10',
        gender: 'Male',
        status: 'Active',
        total_rentals: 25,
        total_spent: 5000.00,
        notes: 'VIP müşteri, premium araçlar tercih ediyor'
      },
      {
        first_name: 'Selin',
        last_name: 'Korkmaz',
        email: 'selin.korkmaz.vip@email.com',
        phone: '+90 541 777 8888',
        address: 'Girne Marina Residence',
        city: 'Girne',
        country: 'KKTC',
        id_number: 'VIP002',
        license_number: 'KKTC-2019-045',
        license_expiry: '2024-12-15',
        date_of_birth: '1982-09-25',
        gender: 'Female',
        status: 'Active',
        total_rentals: 18,
        total_spent: 3600.00,
        notes: 'Lüks araç müşterisi, uzun süreli kiralamalar'
      },
      {
        first_name: 'Burak',
        last_name: 'Özkan',
        email: 'burak.ozkan.vip@email.com',
        phone: '+90 542 999 0000',
        address: 'Gazimağusa Sahil Villaları',
        city: 'Gazimağusa',
        country: 'KKTC',
        id_number: 'VIP003',
        license_number: 'KKTC-2021-078',
        license_expiry: '2026-06-30',
        date_of_birth: '1978-12-05',
        gender: 'Male',
        status: 'Active',
        total_rentals: 22,
        total_spent: 4400.00,
        notes: 'İş adamı, sık seyahat ediyor'
      },
      // Düzenli Müşteriler - Orta seviye
      {
        first_name: 'Deniz',
        last_name: 'Yılmaz',
        email: 'deniz.yilmaz@email.com',
        phone: '+90 543 111 2222',
        address: 'Lefkoşa Üniversite Mahallesi',
        city: 'Lefkoşa',
        country: 'KKTC',
        id_number: 'REG001',
        license_number: 'KKTC-2022-123',
        license_expiry: '2027-03-15',
        date_of_birth: '1985-07-18',
        gender: 'Male',
        status: 'Active',
        total_rentals: 6,
        total_spent: 1200.00,
        notes: 'Düzenli müşteri, aylık kiralama yapıyor'
      },
      {
        first_name: 'Gizem',
        last_name: 'Demir',
        email: 'gizem.demir@email.com',
        phone: '+90 544 333 4444',
        address: 'Girne Sahil Caddesi',
        city: 'Girne',
        country: 'KKTC',
        id_number: 'REG002',
        license_number: 'KKTC-2023-234',
        license_expiry: '2028-09-10',
        date_of_birth: '1990-03-22',
        gender: 'Female',
        status: 'Active',
        total_rentals: 8,
        total_spent: 1600.00,
        notes: 'Hafta sonu kiralamaları yapıyor'
      },
      {
        first_name: 'Emre',
        last_name: 'Kaya',
        email: 'emre.kaya@email.com',
        phone: '+90 545 555 6666',
        address: 'İskele Merkez',
        city: 'İskele',
        country: 'KKTC',
        id_number: 'REG003',
        license_number: 'KKTC-2022-345',
        license_expiry: '2027-11-25',
        date_of_birth: '1987-01-15',
        gender: 'Male',
        status: 'Active',
        total_rentals: 7,
        total_spent: 1400.00,
        notes: 'Aile gezileri için kiralama yapıyor'
      },
      // Yeni Müşteriler - Az kiralama
      {
        first_name: 'Can',
        last_name: 'Arslan',
        email: 'can.arslan@email.com',
        phone: '+90 546 777 8888',
        address: 'Lefke Üniversite Kampüsü',
        city: 'Lefke',
        country: 'KKTC',
        id_number: 'NEW001',
        license_number: 'KKTC-2024-001',
        license_expiry: '2029-01-20',
        date_of_birth: '2000-08-12',
        gender: 'Male',
        status: 'Active',
        total_rentals: 1,
        total_spent: 200.00,
        notes: 'Yeni ehliyet aldı, ilk kiralama'
      },
      {
        first_name: 'Sude',
        last_name: 'Yıldız',
        email: 'sude.yildiz@email.com',
        phone: '+90 547 999 0000',
        address: 'Girne Üniversite Mahallesi',
        city: 'Girne',
        country: 'KKTC',
        id_number: 'NEW002',
        license_number: 'KKTC-2024-045',
        license_expiry: '2029-05-15',
        date_of_birth: '1999-11-30',
        gender: 'Female',
        status: 'Active',
        total_rentals: 2,
        total_spent: 400.00,
        notes: 'Yeni müşteri, arkadaşlarıyla gezi için'
      },
      {
        first_name: 'Kaan',
        last_name: 'Özkan',
        email: 'kaan.ozkan@email.com',
        phone: '+90 548 111 2222',
        address: 'Gazimağusa Üniversite Kampüsü',
        city: 'Gazimağusa',
        country: 'KKTC',
        id_number: 'NEW003',
        license_number: 'KKTC-2024-078',
        license_expiry: '2029-07-10',
        date_of_birth: '2001-04-05',
        gender: 'Male',
        status: 'Active',
        total_rentals: 1,
        total_spent: 150.00,
        notes: 'İlk kiralama deneyimi'
      },
      // Turist Müşteriler - Sezonsal
      {
        first_name: 'Maria',
        last_name: 'Garcia',
        email: 'maria.garcia@email.com',
        phone: '+34 600 123 456',
        address: 'Barcelona, Spain',
        city: 'Lefkoşa',
        country: 'Spain',
        id_number: 'ES12345678',
        license_number: 'ES-2023-001',
        license_expiry: '2028-12-31',
        date_of_birth: '1988-06-15',
        gender: 'Female',
        status: 'Active',
        total_rentals: 4,
        total_spent: 800.00,
        notes: 'İspanyol turist, yaz aylarında geliyor'
      },
      {
        first_name: 'Hans',
        last_name: 'Müller',
        email: 'hans.muller@email.com',
        phone: '+49 170 987 654',
        address: 'Berlin, Germany',
        city: 'Girne',
        country: 'Germany',
        id_number: 'DE87654321',
        license_number: 'DE-2022-045',
        license_expiry: '2027-09-20',
        date_of_birth: '1985-12-03',
        gender: 'Male',
        status: 'Active',
        total_rentals: 6,
        total_spent: 1200.00,
        notes: 'Alman turist, kış aylarında geliyor'
      },
      {
        first_name: 'Anna',
        last_name: 'Kowalski',
        email: 'anna.kowalski@email.com',
        phone: '+48 500 555 123',
        address: 'Warsaw, Poland',
        city: 'Gazimağusa',
        country: 'Poland',
        id_number: 'PL55566677',
        license_number: 'PL-2023-123',
        license_expiry: '2028-06-15',
        date_of_birth: '1992-03-28',
        gender: 'Female',
        status: 'Active',
        total_rentals: 3,
        total_spent: 600.00,
        notes: 'Polonyalı turist, bahar aylarında geliyor'
      },
      // İş Müşterileri - Kurumsal
      {
        first_name: 'Ahmet',
        last_name: 'Şahin',
        email: 'ahmet.sahin@company.com',
        phone: '+90 549 333 4444',
        address: 'İstanbul, Türkiye',
        city: 'Lefkoşa',
        country: 'Turkey',
        id_number: 'TR333444555',
        license_number: 'TR-2021-001',
        license_expiry: '2026-12-31',
        date_of_birth: '1975-08-20',
        gender: 'Male',
        status: 'Active',
        total_rentals: 12,
        total_spent: 2400.00,
        notes: 'İş seyahatleri için sık geliyor'
      },
      {
        first_name: 'Fatma',
        last_name: 'Korkmaz',
        email: 'fatma.korkmaz@business.com',
        phone: '+90 550 555 6666',
        address: 'Ankara, Türkiye',
        city: 'Girne',
        country: 'Turkey',
        id_number: 'TR555666777',
        license_number: 'TR-2022-045',
        license_expiry: '2027-06-30',
        date_of_birth: '1980-11-12',
        gender: 'Female',
        status: 'Active',
        total_rentals: 9,
        total_spent: 1800.00,
        notes: 'Kurumsal müşteri, aylık toplantılar için'
      },
      // Pasif Müşteriler - Uzun süredir gelmeyen
      {
        first_name: 'Mehmet',
        last_name: 'Demir',
        email: 'mehmet.demir@email.com',
        phone: '+90 551 777 8888',
        address: 'Lefkoşa Eski Mahalle',
        city: 'Lefkoşa',
        country: 'KKTC',
        id_number: 'INACT001',
        license_number: 'KKTC-2020-123',
        license_expiry: '2025-03-15',
        date_of_birth: '1983-05-25',
        gender: 'Male',
        status: 'Inactive',
        total_rentals: 2,
        total_spent: 300.00,
        notes: 'Son 2 yıldır kiralama yapmıyor'
      },
      {
        first_name: 'Ayşe',
        last_name: 'Yılmaz',
        email: 'ayse.yilmaz@email.com',
        phone: '+90 552 999 0000',
        address: 'Girne Eski Sahil',
        city: 'Girne',
        country: 'KKTC',
        id_number: 'INACT002',
        license_number: 'KKTC-2019-234',
        license_expiry: '2024-08-20',
        date_of_birth: '1988-09-10',
        gender: 'Female',
        status: 'Inactive',
        total_rentals: 1,
        total_spent: 200.00,
        notes: 'Son 3 yıldır aktif değil'
      },
      {
        first_name: 'Ali',
        last_name: 'Kaya',
        email: 'ali.kaya@email.com',
        phone: '+90 553 111 2222',
        address: 'Gazimağusa Eski Mahalle',
        city: 'Gazimağusa',
        country: 'KKTC',
        id_number: 'INACT003',
        license_number: 'KKTC-2021-345',
        license_expiry: '2026-11-30',
        date_of_birth: '1985-12-18',
        gender: 'Male',
        status: 'Inactive',
        total_rentals: 3,
        total_spent: 450.00,
        notes: 'Son 1.5 yıldır kiralama yapmıyor'
      },
      // Bloke Müşteriler
      {
        first_name: 'Mustafa',
        last_name: 'Şahin',
        email: 'mustafa.sahin@email.com',
        phone: '+90 554 333 4444',
        address: 'Güzelyurt Merkez',
        city: 'Güzelyurt',
        country: 'KKTC',
        id_number: 'BLOCK001',
        license_number: 'KKTC-2021-456',
        license_expiry: '2026-12-25',
        date_of_birth: '1983-06-18',
        gender: 'Male',
        status: 'Blocked',
        total_rentals: 2,
        total_spent: 400.00,
        notes: 'Ödeme sorunu yaşadı, hesap bloke edildi'
      },
      {
        first_name: 'Zeynep',
        last_name: 'Arslan',
        email: 'zeynep.arslan@email.com',
        phone: '+90 555 555 6666',
        address: 'Dipkarpaz Sahil Yolu',
        city: 'Dipkarpaz',
        country: 'KKTC',
        id_number: 'BLOCK002',
        license_number: 'KKTC-2023-567',
        license_expiry: '2028-07-05',
        date_of_birth: '1995-01-30',
        gender: 'Female',
        status: 'Blocked',
        total_rentals: 1,
        total_spent: 150.00,
        notes: 'Araç hasarı nedeniyle bloke edildi'
      }
    ];

    // Insert customers
    for (const customer of customers) {
      const query = `
        INSERT INTO customers (
          first_name, last_name, email, phone, address, city, country,
          id_number, license_number, license_expiry, date_of_birth, gender,
          status, total_rentals, total_spent, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      await connection.execute(query, [
        customer.first_name, customer.last_name, customer.email, customer.phone,
        customer.address, customer.city, customer.country, customer.id_number,
        customer.license_number, customer.license_expiry, customer.date_of_birth,
        customer.gender, customer.status, customer.total_rentals, customer.total_spent,
        customer.notes
      ]);

      console.log(`Added customer: ${customer.first_name} ${customer.last_name}`);
    }

    console.log(`\n✅ Successfully added ${customers.length} sample customers!`);

  } catch (error) {
    console.error('Error inserting sample customers:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

insertSampleCustomers();




