-- Enable required extensions for geospatial queries
CREATE EXTENSION IF NOT EXISTS cube;
CREATE EXTENSION IF NOT EXISTS earthdistance;

-- Cached Business Data Table
CREATE TABLE IF NOT EXISTS cached_businesses (
  id TEXT PRIMARY KEY,
  place_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  category TEXT,
  phone TEXT,
  website TEXT,
  rating DOUBLE PRECISION,
  total_reviews INTEGER,
  price_level INTEGER,
  
  -- AI Analysis Results
  safety_score INTEGER DEFAULT 0,
  wheelchair_accessible BOOLEAN DEFAULT false,
  lgbtq_friendly BOOLEAN DEFAULT false,
  sensory_friendly BOOLEAN DEFAULT false,
  quiet_space_available BOOLEAN DEFAULT false,
  accessibility_features TEXT[], -- Array of features
  
  -- Metadata
  open_now BOOLEAN,
  opening_hours JSONB,
  photos TEXT[], -- Array of photo URLs
  
  -- Cache management
  last_updated TIMESTAMP DEFAULT NOW(),
  cache_hits INTEGER DEFAULT 0,
  
  -- Search optimization (will be created with trigger instead)
  search_vector tsvector,
  
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for fast retrieval
CREATE INDEX IF NOT EXISTS idx_cached_businesses_place_id ON cached_businesses(place_id);
CREATE INDEX IF NOT EXISTS idx_cached_businesses_city ON cached_businesses(city);
CREATE INDEX IF NOT EXISTS idx_cached_businesses_category ON cached_businesses(category);
CREATE INDEX IF NOT EXISTS idx_cached_businesses_location ON cached_businesses USING GIST (
  ll_to_earth(latitude, longitude)
);
CREATE INDEX IF NOT EXISTS idx_cached_businesses_search ON cached_businesses USING GIN(search_vector);
CREATE INDEX IF NOT EXISTS idx_cached_businesses_last_updated ON cached_businesses(last_updated);

-- Function to update search vector
CREATE OR REPLACE FUNCTION update_cached_business_search_vector()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector := to_tsvector('english',
    coalesce(NEW.name, '') || ' ' ||
    coalesce(NEW.address, '') || ' ' ||
    coalesce(NEW.category, '') || ' ' ||
    coalesce(array_to_string(NEW.accessibility_features, ' '), '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Trigger to automatically update search_vector
CREATE TRIGGER tsvector_update_trigger
  BEFORE INSERT OR UPDATE ON cached_businesses
  FOR EACH ROW
  EXECUTE FUNCTION update_cached_business_search_vector();

-- Create a function to find nearby cached businesses
CREATE OR REPLACE FUNCTION find_nearby_cached_businesses(
  user_lat DOUBLE PRECISION,
  user_lng DOUBLE PRECISION,
  radius_miles INTEGER DEFAULT 25,
  search_query TEXT DEFAULT NULL,
  min_safety_score INTEGER DEFAULT 0
)
RETURNS TABLE (
  id TEXT,
  name TEXT,
  address TEXT,
  distance_miles DOUBLE PRECISION,
  safety_score INTEGER,
  rating DOUBLE PRECISION,
  wheelchair_accessible BOOLEAN,
  lgbtq_friendly BOOLEAN,
  cache_age_hours INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    cb.id,
    cb.name,
    cb.address,
    earth_distance(
      ll_to_earth(user_lat, user_lng),
      ll_to_earth(cb.latitude, cb.longitude)
    ) * 0.000621371 as distance_miles, -- Convert meters to miles
    cb.safety_score,
    cb.rating,
    cb.wheelchair_accessible,
    cb.lgbtq_friendly,
    EXTRACT(EPOCH FROM (NOW() - cb.last_updated))::INTEGER / 3600 as cache_age_hours
  FROM cached_businesses cb
  WHERE 
    earth_box(ll_to_earth(user_lat, user_lng), radius_miles * 1609.34) @> ll_to_earth(cb.latitude, cb.longitude)
    AND cb.safety_score >= min_safety_score
    AND (
      search_query IS NULL 
      OR cb.search_vector @@ to_tsquery('english', search_query)
    )
    AND (NOW() - cb.last_updated) < INTERVAL '7 days' -- Cache valid for 7 days
  ORDER BY distance_miles ASC
  LIMIT 50;
END;
$$ LANGUAGE plpgsql;

-- Cache statistics view
CREATE OR REPLACE VIEW cache_statistics AS
SELECT 
  COUNT(*) as total_cached,
  SUM(cache_hits) as total_hits,
  AVG(cache_hits) as avg_hits_per_business,
  COUNT(*) FILTER (WHERE last_updated > NOW() - INTERVAL '24 hours') as cached_last_24h,
  COUNT(*) FILTER (WHERE last_updated > NOW() - INTERVAL '7 days') as cached_last_7d,
  COUNT(DISTINCT city) as cities_covered,
  COUNT(DISTINCT category) as categories_covered
FROM cached_businesses;
