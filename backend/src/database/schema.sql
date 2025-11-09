-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  role VARCHAR(20) DEFAULT 'guest' CHECK (role IN ('guest', 'admin', 'staff')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Rooms table
CREATE TABLE IF NOT EXISTS rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_number VARCHAR(10) UNIQUE NOT NULL,
  type VARCHAR(50) NOT NULL,
  floor INTEGER NOT NULL,
  capacity INTEGER NOT NULL,
  price_per_night DECIMAL(10, 2) NOT NULL,
  status VARCHAR(20) DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'maintenance', 'cleaning')),
  description TEXT,
  amenities TEXT[], -- Array of amenities
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  check_in_date TIMESTAMP NOT NULL,
  check_out_date TIMESTAMP NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled')),
  number_of_guests INTEGER NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  special_requests TEXT,
  access_code VARCHAR(10),
  qr_code TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Documents table
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL CHECK (type IN ('id_card', 'passport', 'driving_license', 'contract')),
  file_path VARCHAR(500) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  payment_method VARCHAR(50) NOT NULL,
  transaction_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Additional charges table (for mini-bar, room service, etc.)
CREATE TABLE IF NOT EXISTS additional_charges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  description VARCHAR(255) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_room_id ON bookings(room_id);
CREATE INDEX IF NOT EXISTS idx_bookings_dates ON bookings(check_in_date, check_out_date);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_documents_booking_id ON documents(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_booking_id ON payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_rooms_status ON rooms(status);

-- Create default admin user (password: admin123 - should be changed in production)
-- Password hash for 'admin123' using bcrypt
INSERT INTO users (email, password_hash, first_name, last_name, phone, role)
VALUES ('admin@hotel.com', '$2b$10$X7KQVzJYkJrJZIxVZJZhLOqGXQP8rY8nZCXvB6YQ7ZH8qYQJ8vJXu', 'Admin', 'User', '+39 000 000 0000', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Insert sample rooms
INSERT INTO rooms (room_number, type, floor, capacity, price_per_night, status, description, amenities)
VALUES
  ('101', 'Single', 1, 1, 80.00, 'available', 'Comfortable single room with city view', ARRAY['wifi', 'tv', 'air_conditioning', 'minibar']),
  ('102', 'Double', 1, 2, 120.00, 'available', 'Spacious double room with balcony', ARRAY['wifi', 'tv', 'air_conditioning', 'minibar', 'balcony']),
  ('103', 'Suite', 1, 4, 250.00, 'available', 'Luxury suite with living area', ARRAY['wifi', 'tv', 'air_conditioning', 'minibar', 'balcony', 'jacuzzi']),
  ('201', 'Single', 2, 1, 80.00, 'available', 'Comfortable single room with city view', ARRAY['wifi', 'tv', 'air_conditioning', 'minibar']),
  ('202', 'Double', 2, 2, 120.00, 'available', 'Spacious double room with balcony', ARRAY['wifi', 'tv', 'air_conditioning', 'minibar', 'balcony']),
  ('203', 'Triple', 2, 3, 180.00, 'available', 'Large triple room perfect for families', ARRAY['wifi', 'tv', 'air_conditioning', 'minibar', 'balcony'])
ON CONFLICT (room_number) DO NOTHING;
