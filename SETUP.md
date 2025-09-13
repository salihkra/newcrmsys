# Fleet Management System Setup Guide

## Prerequisites

1. **Node.js** (version 16 or higher)
2. **MySQL** (version 5.7 or higher)
3. **npm** or **yarn**

## Database Setup

### 1. Create MySQL Database

```sql
CREATE DATABASE crm_fleet;
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory with the following content:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=crm_fleet
DB_PORT=3306
PORT=3001
```

**Note:** Replace `your_mysql_password` with your actual MySQL password.

## Installation & Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Start the Backend Server

In one terminal window:

```bash
npm run server
```

The backend server will start on `http://localhost:3001`

### 3. Start the Frontend Development Server

In another terminal window:

```bash
npm run dev
```

The frontend will be available at `http://localhost:5174` (or the next available port)

## Features

### Fleet Management
- **Add Vehicles**: Complete form with all required fields
- **Edit Vehicles**: Update vehicle information
- **Delete Vehicles**: Remove vehicles with confirmation
- **Filter System**: Search and filter by multiple criteria
- **Status Management**: Track vehicle availability

### Vehicle Information Fields
- Make & Model
- Year
- License Plate (unique)
- VIN (unique)
- Color
- Fuel Type (Gasoline, Diesel, Electric, Hybrid, Other)
- Transmission (Automatic, Manual)
- Mileage
- Daily Rate
- Status (Available, Rented, Maintenance, Out of Service)
- Features (optional)
- Image URL (optional)

### Filter Options
- Search by make, model, license plate, or VIN
- Filter by make
- Filter by fuel type
- Filter by status
- Price range filtering (coming soon)

## API Endpoints

### Vehicles
- `GET /api/vehicles` - Get all vehicles with filtering
- `GET /api/vehicles/:id` - Get specific vehicle
- `POST /api/vehicles` - Add new vehicle
- `PUT /api/vehicles/:id` - Update vehicle
- `DELETE /api/vehicles/:id` - Delete vehicle

### Filter Options
- `GET /api/vehicles/filters/options` - Get available filter options

## Troubleshooting

### Database Connection Issues
1. Ensure MySQL is running
2. Check your database credentials in `.env`
3. Verify the database `crm_fleet` exists
4. Check if the port 3306 is available

### Server Issues
1. Make sure no other application is using port 3001
2. Check if all dependencies are installed
3. Verify the `.env` file exists and is properly configured

### Frontend Issues
1. Ensure the backend server is running on port 3001
2. Check browser console for CORS errors
3. Verify all React dependencies are installed

## Usage

1. Navigate to the Fleet section in the navbar
2. Click "Add Vehicle" to add a new vehicle
3. Use the filter options to search and filter vehicles
4. Click "Edit" or "Delete" on vehicle cards to manage them
5. All changes are automatically saved to the MySQL database

## Database Schema

The system automatically creates the `vehicles` table with the following structure:

```sql
CREATE TABLE vehicles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  make VARCHAR(100) NOT NULL,
  model VARCHAR(100) NOT NULL,
  year INT NOT NULL,
  license_plate VARCHAR(20) UNIQUE NOT NULL,
  vin VARCHAR(17) UNIQUE NOT NULL,
  color VARCHAR(50) NOT NULL,
  fuel_type ENUM('Gasoline', 'Diesel', 'Electric', 'Hybrid', 'Other') NOT NULL,
  transmission ENUM('Automatic', 'Manual') NOT NULL,
  mileage INT NOT NULL,
  daily_rate DECIMAL(10,2) NOT NULL,
  status ENUM('Available', 'Rented', 'Maintenance', 'Out of Service') DEFAULT 'Available',
  features TEXT,
  image_url VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

