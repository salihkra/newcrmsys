const mysql = require('mysql2/promise');
require('dotenv').config();

class ConflictDetector {
  constructor() {
    this.connection = null;
  }

  async connect() {
    this.connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: process.env.DB_PORT
    });
  }

  async disconnect() {
    if (this.connection) {
      await this.connection.end();
    }
  }

  // Mevcut tüm çakışmaları tespit et
  async detectAllConflicts() {
    console.log('🔍 Tüm çakışmalar tespit ediliyor...\n');

    const conflicts = await this.connection.execute(`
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

    return conflicts[0];
  }

  // Plaka bazlı çakışmaları tespit et
  async detectLicensePlateConflicts() {
    console.log('🚗 Plaka bazlı çakışmalar tespit ediliyor...\n');

    const conflicts = await this.connection.execute(`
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

    return conflicts[0];
  }

  // Çakışma raporu oluştur
  async generateConflictReport() {
    const vehicleConflicts = await this.detectAllConflicts();
    const licensePlateConflicts = await this.detectLicensePlateConflicts();

    console.log('📊 ÇAKIŞMA RAPORU');
    console.log('================\n');

    if (vehicleConflicts.length === 0 && licensePlateConflicts.length === 0) {
      console.log('✅ Hiç çakışma bulunamadı! Sistem temiz.');
      return;
    }

    // Aynı araç çakışmaları
    if (vehicleConflicts.length > 0) {
      console.log('🚨 AYNI ARAÇ ÇAKIŞMALARI:');
      console.log('========================');
      
      vehicleConflicts.forEach((conflict, index) => {
        console.log(`\n${index + 1}. Çakışma Detayı:`);
        console.log(`   Araç: ${conflict.make} ${conflict.model} (${conflict.license_plate})`);
        console.log(`   Rezervasyon #${conflict.booking1_id}: ${conflict.customer1_first_name} ${conflict.customer1_last_name}`);
        console.log(`     Tarihler: ${new Date(conflict.pickup1_date).toLocaleDateString('tr-TR')} - ${new Date(conflict.return1_date).toLocaleDateString('tr-TR')}`);
        console.log(`     Durum: ${conflict.status1}`);
        console.log(`   Rezervasyon #${conflict.booking2_id}: ${conflict.customer2_first_name} ${conflict.customer2_last_name}`);
        console.log(`     Tarihler: ${new Date(conflict.pickup2_date).toLocaleDateString('tr-TR')} - ${new Date(conflict.return2_date).toLocaleDateString('tr-TR')}`);
        console.log(`     Durum: ${conflict.status2}`);
      });
    }

    // Plaka bazlı çakışmalar
    if (licensePlateConflicts.length > 0) {
      console.log('\n🚗 PLAKA BAZLI ÇAKIŞMALAR:');
      console.log('==========================');
      
      licensePlateConflicts.forEach((conflict, index) => {
        console.log(`\n${index + 1}. Plaka Çakışması:`);
        console.log(`   Plaka: ${conflict.license_plate}`);
        console.log(`   Araç 1: ${conflict.make} ${conflict.model} (ID: ${conflict.vehicle1_id})`);
        console.log(`   Araç 2: ${conflict.make} ${conflict.model} (ID: ${conflict.vehicle2_id})`);
        console.log(`   Rezervasyon #${conflict.booking1_id}: ${conflict.customer1_first_name} ${conflict.customer1_last_name}`);
        console.log(`     Tarihler: ${new Date(conflict.pickup1_date).toLocaleDateString('tr-TR')} - ${new Date(conflict.return1_date).toLocaleDateString('tr-TR')}`);
        console.log(`   Rezervasyon #${conflict.booking2_id}: ${conflict.customer2_first_name} ${conflict.customer2_last_name}`);
        console.log(`     Tarihler: ${new Date(conflict.pickup2_date).toLocaleDateString('tr-TR')} - ${new Date(conflict.return2_date).toLocaleDateString('tr-TR')}`);
      });
    }

    console.log(`\n📈 ÖZET:`);
    console.log(`   Toplam araç çakışması: ${vehicleConflicts.length}`);
    console.log(`   Toplam plaka çakışması: ${licensePlateConflicts.length}`);
    console.log(`   Toplam çakışma: ${vehicleConflicts.length + licensePlateConflicts.length}`);
  }

  // Çakışma çözüm önerileri
  async generateResolutionSuggestions() {
    const vehicleConflicts = await this.detectAllConflicts();
    const licensePlateConflicts = await this.detectLicensePlateConflicts();

    console.log('\n💡 ÇÖZÜM ÖNERİLERİ:');
    console.log('==================\n');

    if (vehicleConflicts.length === 0 && licensePlateConflicts.length === 0) {
      console.log('✅ Çözülecek çakışma yok.');
      return;
    }

    // Çözüm önerileri
    console.log('1. 🚫 Pending durumundaki rezervasyonları iptal et');
    console.log('2. 📅 Çakışan tarihleri değiştir');
    console.log('3. 🚗 Alternatif araç öner');
    console.log('4. ⏰ Rezervasyon sürelerini kısalt');
    console.log('5. 🔄 Müşterilerle iletişime geç');

    // Otomatik çözüm önerileri
    console.log('\n🤖 OTOMATİK ÇÖZÜM ÖNERİLERİ:');
    
    vehicleConflicts.forEach((conflict, index) => {
      console.log(`\nÇakışma ${index + 1}:`);
      
      if (conflict.status1 === 'Pending' && conflict.status2 !== 'Pending') {
        console.log(`   → Rezervasyon #${conflict.booking1_id} iptal edilebilir (Pending durumunda)`);
      } else if (conflict.status2 === 'Pending' && conflict.status1 !== 'Pending') {
        console.log(`   → Rezervasyon #${conflict.booking2_id} iptal edilebilir (Pending durumunda)`);
      } else {
        console.log(`   → Her iki rezervasyon da aktif, manuel müdahale gerekli`);
      }
    });
  }

  // Çakışmaları otomatik çöz
  async autoResolveConflicts() {
    console.log('\n🔧 OTOMATİK ÇÖZÜM BAŞLATILIYOR...\n');

    const vehicleConflicts = await this.detectAllConflicts();
    let resolvedCount = 0;

    for (const conflict of vehicleConflicts) {
      // Pending durumundaki rezervasyonları iptal et
      if (conflict.status1 === 'Pending' && conflict.status2 !== 'Pending') {
        await this.connection.execute(
          'UPDATE bookings SET status = "Cancelled" WHERE id = ?',
          [conflict.booking1_id]
        );
        console.log(`✅ Rezervasyon #${conflict.booking1_id} iptal edildi (Pending durumunda)`);
        resolvedCount++;
      } else if (conflict.status2 === 'Pending' && conflict.status1 !== 'Pending') {
        await this.connection.execute(
          'UPDATE bookings SET status = "Cancelled" WHERE id = ?',
          [conflict.booking2_id]
        );
        console.log(`✅ Rezervasyon #${conflict.booking2_id} iptal edildi (Pending durumunda)`);
        resolvedCount++;
      }
    }

    console.log(`\n🎉 ${resolvedCount} çakışma otomatik olarak çözüldü!`);
    
    if (resolvedCount < vehicleConflicts.length) {
      console.log(`⚠️  ${vehicleConflicts.length - resolvedCount} çakışma manuel müdahale gerektiriyor.`);
    }
  }
}

// Script olarak çalıştırılabilir
async function main() {
  const detector = new ConflictDetector();
  
  try {
    await detector.connect();
    await detector.generateConflictReport();
    await detector.generateResolutionSuggestions();
    
    // Otomatik çözüm için kullanıcıdan onay al
    console.log('\n❓ Otomatik çözüm uygulanacak mı? (y/n)');
    // Bu kısım manuel olarak çalıştırılabilir
    // await detector.autoResolveConflicts();
    
  } catch (error) {
    console.error('❌ Hata:', error);
  } finally {
    await detector.disconnect();
  }
}

// Eğer script olarak çalıştırılıyorsa
if (require.main === module) {
  main();
}

module.exports = ConflictDetector;
