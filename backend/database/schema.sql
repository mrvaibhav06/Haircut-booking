-- Schema for QuickCut backend

-- Barbers table
CREATE TABLE IF NOT EXISTS barbers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  owner_name TEXT NOT NULL,
  shop_name TEXT NOT NULL,
  address TEXT,
  experience INTEGER,
  staff INTEGER,
  whatsapp TEXT NOT NULL,
  opening_time TEXT,
  closing_time TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  service TEXT,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  barber_id INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(barber_id) REFERENCES barbers(id)
);

-- Users table (for signup/login)
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  email TEXT UNIQUE,
  password TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Helpful indexes
CREATE INDEX IF NOT EXISTS idx_barbers_whatsapp ON barbers(whatsapp);
CREATE INDEX IF NOT EXISTS idx_bookings_barber_id ON bookings(barber_id);
