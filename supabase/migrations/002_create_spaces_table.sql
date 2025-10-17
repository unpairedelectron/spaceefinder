-- Create spaces table with geolocation support
-- Migration: 002_create_spaces_table.sql

-- Enable PostGIS extension for geolocation queries (optional but recommended)
CREATE EXTENSION IF NOT EXISTS postgis;

-- Create spaces table
CREATE TABLE IF NOT EXISTS public.spaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  
  -- Location data
  address JSONB NOT NULL DEFAULT '{}'::jsonb,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  location GEOGRAPHY(POINT, 4326), -- PostGIS geography type for efficient spatial queries
  
  -- Features and amenities
  accessibility_features TEXT[] DEFAULT '{}',
  amenities TEXT[] DEFAULT '{}',
  
  -- Rating and reviews
  rating DECIMAL(3, 2) DEFAULT 0,
  review_count INTEGER DEFAULT 0,
  
  -- Verification and images
  verified BOOLEAN DEFAULT FALSE,
  images TEXT[] DEFAULT '{}',
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Indexes for performance
  CONSTRAINT valid_latitude CHECK (latitude >= -90 AND latitude <= 90),
  CONSTRAINT valid_longitude CHECK (longitude >= -180 AND longitude <= 180),
  CONSTRAINT valid_rating CHECK (rating >= 0 AND rating <= 5)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_spaces_category ON public.spaces(category);
CREATE INDEX IF NOT EXISTS idx_spaces_rating ON public.spaces(rating);
CREATE INDEX IF NOT EXISTS idx_spaces_verified ON public.spaces(verified);
CREATE INDEX IF NOT EXISTS idx_spaces_city ON public.spaces USING GIN ((address->'city'));

-- Create spatial index on location column (requires PostGIS)
-- This significantly speeds up nearby searches
CREATE INDEX IF NOT EXISTS idx_spaces_location ON public.spaces USING GIST(location);

-- Create index on latitude/longitude for Haversine calculations
CREATE INDEX IF NOT EXISTS idx_spaces_lat_lng ON public.spaces(latitude, longitude);

-- Trigger to automatically update the location geography from lat/lng
CREATE OR REPLACE FUNCTION update_space_location()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.latitude IS NOT NULL AND NEW.longitude IS NOT NULL THEN
    NEW.location := ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326)::geography;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_space_location
  BEFORE INSERT OR UPDATE ON public.spaces
  FOR EACH ROW
  EXECUTE FUNCTION update_space_location();

-- Trigger to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_spaces_updated_at
  BEFORE UPDATE ON public.spaces
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE public.spaces ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can read spaces
CREATE POLICY "Spaces are viewable by everyone" ON public.spaces
  FOR SELECT USING (true);

-- Policy: Only authenticated users can insert spaces
CREATE POLICY "Authenticated users can insert spaces" ON public.spaces
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Policy: Only authenticated users can update spaces
CREATE POLICY "Authenticated users can update spaces" ON public.spaces
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Insert sample data for testing
INSERT INTO public.spaces (name, description, category, address, latitude, longitude, accessibility_features, amenities, rating, review_count, verified, images) VALUES
  (
    'Rainbow Community Center',
    'A welcoming space for LGBTQ+ community members with support groups, events, and resources.',
    'Community Center',
    '{"street": "123 Main St", "city": "Pune", "state": "Maharashtra", "country": "India", "postalCode": "411001"}'::jsonb,
    18.5204,
    73.8567,
    ARRAY['Wheelchair Accessible', 'Gender Neutral Restrooms', 'Sign Language Services'],
    ARRAY['Free WiFi', 'Library', 'Counseling Services', 'Event Space'],
    4.7,
    42,
    true,
    ARRAY['https://images.unsplash.com/photo-1497366216548-37526070297c']
  ),
  (
    'Safe Haven Cafe',
    'A cozy cafe that celebrates diversity and provides a safe space for all community members.',
    'Cafe',
    '{"street": "456 Park Ave", "city": "Pune", "state": "Maharashtra", "country": "India", "postalCode": "411002"}'::jsonb,
    18.5314,
    73.8446,
    ARRAY['Wheelchair Accessible', 'Quiet Spaces'],
    ARRAY['Free WiFi', 'Vegan Options', 'Outdoor Seating'],
    4.5,
    87,
    true,
    ARRAY['https://images.unsplash.com/photo-1554118811-1e0d58224f24']
  ),
  (
    'Unity Health Clinic',
    'Healthcare services with inclusive practices for underrepresented communities.',
    'Healthcare',
    '{"street": "789 Health Rd", "city": "Pune", "state": "Maharashtra", "country": "India", "postalCode": "411003"}'::jsonb,
    18.5642,
    73.9088,
    ARRAY['Wheelchair Accessible', 'Sign Language Services', 'Gender Neutral Restrooms'],
    ARRAY['Mental Health Services', 'Free Consultation', 'Pharmacy'],
    4.8,
    156,
    true,
    ARRAY['https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d']
  ),
  (
    'Diversity Library',
    'A public library with inclusive collection and programs for all ages and backgrounds.',
    'Library',
    '{"street": "321 Book St", "city": "Mumbai", "state": "Maharashtra", "country": "India", "postalCode": "400001"}'::jsonb,
    19.0760,
    72.8777,
    ARRAY['Wheelchair Accessible', 'Quiet Spaces', 'Braille Materials'],
    ARRAY['Free WiFi', 'Study Rooms', 'Computer Access', 'Kids Programs'],
    4.6,
    203,
    true,
    ARRAY['https://images.unsplash.com/photo-1521587760476-6c12a4b040da']
  ),
  (
    'Harmony Support Group',
    'Weekly support group meetings for mental health, addiction recovery, and personal growth.',
    'Support Group',
    '{"street": "654 Hope Lane", "city": "Pune", "state": "Maharashtra", "country": "India", "postalCode": "411004"}'::jsonb,
    18.4520,
    73.8567,
    ARRAY['Wheelchair Accessible', 'Quiet Spaces'],
    ARRAY['Counseling Services', 'Free Sessions', 'Peer Support'],
    4.9,
    78,
    true,
    ARRAY['https://images.unsplash.com/photo-1573496359142-b8d87734a5a2']
  );

COMMENT ON TABLE public.spaces IS 'Safe spaces directory with geolocation support';
COMMENT ON COLUMN public.spaces.location IS 'PostGIS geography point for efficient spatial queries';
COMMENT ON COLUMN public.spaces.latitude IS 'Latitude coordinate (-90 to 90)';
COMMENT ON COLUMN public.spaces.longitude IS 'Longitude coordinate (-180 to 180)';
