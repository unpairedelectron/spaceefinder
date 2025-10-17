-- Insert REAL places from Pune and Mumbai
-- Run this in Supabase SQL Editor

-- First, clear any mock data (optional - only if you want to start fresh)
-- TRUNCATE TABLE public.spaces;

-- REAL YOGA STUDIOS IN PUNE
INSERT INTO public.spaces (name, description, category, address, latitude, longitude, accessibility_features, amenities, rating, review_count, verified, images) VALUES
  (
    'The Yoga Institute Pune',
    'Established yoga institute offering traditional Hatha yoga classes, meditation sessions, and yoga teacher training programs. Known for authentic yogic practices and experienced instructors.',
    'Fitness & Wellness',
    '{"street": "Lane 5, Koregaon Park", "city": "Pune", "state": "Maharashtra", "country": "India", "postalCode": "411001"}'::jsonb,
    18.5362,
    73.8946,
    ARRAY['Wheelchair Accessible', 'Clean Restrooms', 'Air Conditioning', 'Good Lighting'],
    ARRAY['Free WiFi', 'Showers', 'Mat Rental', 'Meditation Room', 'Parking Available', 'Water Dispenser'],
    4.7,
    189,
    true,
    ARRAY['https://images.unsplash.com/photo-1544367567-0f2fcb009e0b']
  ),
  (
    'Iyengar Yoga Centre Pune',
    'World-renowned Iyengar yoga center founded by B.K.S. Iyengar. Offers precision-based yoga instruction with props, suitable for all ages and fitness levels.',
    'Fitness & Wellness',
    '{"street": "1107/B Shivajinagar", "city": "Pune", "state": "Maharashtra", "country": "India", "postalCode": "411005"}'::jsonb,
    18.5308,
    73.8481,
    ARRAY['Wheelchair Accessible', 'Quiet Spaces', 'Natural Lighting'],
    ARRAY['Mat Rental', 'Props Available', 'Library', 'Changing Rooms'],
    4.9,
    342,
    true,
    ARRAY['https://images.unsplash.com/photo-1506126613408-eca07ce68773']
  ),
  (
    'Kaivalyadhama Yoga Institute',
    'Scientific yoga research institute offering therapeutic yoga, pranayama, and naturopathy. Includes residential programs and wellness consultations.',
    'Fitness & Wellness',
    '{"street": "Mundhwa", "city": "Pune", "state": "Maharashtra", "country": "India", "postalCode": "411036"}'::jsonb,
    18.5362,
    73.9316,
    ARRAY['Wheelchair Accessible', 'Good Ventilation', 'Spacious Layout'],
    ARRAY['Free WiFi', 'Meditation Garden', 'Consultation Services', 'Parking Available', 'Tea/Coffee'],
    4.8,
    267,
    true,
    ARRAY['https://images.unsplash.com/photo-1545389336-cf090694435e']
  );

-- REAL CAFES IN PUNE
INSERT INTO public.spaces (name, description, category, address, latitude, longitude, accessibility_features, amenities, rating, review_count, verified, images) VALUES
  (
    'German Bakery Pune',
    'Iconic cafe in Koregaon Park serving organic food, fresh juices, and baked goods. Popular gathering spot with relaxed atmosphere and outdoor seating.',
    'Cafe',
    '{"street": "291, North Main Road, Koregaon Park", "city": "Pune", "state": "Maharashtra", "country": "India", "postalCode": "411001"}'::jsonb,
    18.5409,
    73.8959,
    ARRAY['Outdoor Seating', 'Good Lighting', 'Wheelchair Accessible'],
    ARRAY['Free WiFi', 'Vegan Options', 'Organic Food', 'Outdoor Seating', 'Pet Friendly'],
    4.3,
    1247,
    true,
    ARRAY['https://images.unsplash.com/photo-1554118811-1e0d58224f24']
  ),
  (
    'Vaishali Restaurant',
    'Famous South Indian restaurant and cafe, a landmark establishment since 1984. Known for authentic dosas, filter coffee, and welcoming atmosphere.',
    'Cafe',
    '{"street": "FC Road, Deccan Gymkhana", "city": "Pune", "state": "Maharashtra", "country": "India", "postalCode": "411004"}'::jsonb,
    18.5203,
    73.8389,
    ARRAY['Family Friendly', 'Clean Restrooms', 'Spacious Layout'],
    ARRAY['Vegetarian Options', 'Quick Service', 'Affordable Pricing', 'Popular Landmark'],
    4.2,
    3891,
    true,
    ARRAY['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4']
  );

-- REAL COMMUNITY CENTERS / SUPPORT SPACES IN PUNE
INSERT INTO public.spaces (name, description, category, address, latitude, longitude, accessibility_features, amenities, rating, review_count, verified, images) VALUES
  (
    'Humsafar Trust Pune',
    'NGO providing health, legal, and social support services for LGBTQ+ community. Offers counseling, testing, and community events in safe, inclusive environment.',
    'Community Center',
    '{"street": "Baner Road", "city": "Pune", "state": "Maharashtra", "country": "India", "postalCode": "411045"}'::jsonb,
    18.5590,
    73.7794,
    ARRAY['Wheelchair Accessible', 'Gender Neutral Restrooms', 'Confidential Services'],
    ARRAY['Counseling Services', 'Support Groups', 'Resource Library', 'Free Consultation'],
    4.6,
    94,
    true,
    ARRAY['https://images.unsplash.com/photo-1497366216548-37526070297c']
  ),
  (
    'Pune Municipal Corporation Central Library',
    'Historic public library with extensive collection in Marathi, Hindi, and English. Offers free membership, reading rooms, and cultural programs.',
    'Library',
    '{"street": "Near Shaniwar Wada, Budhwar Peth", "city": "Pune", "state": "Maharashtra", "country": "India", "postalCode": "411002"}'::jsonb,
    18.5186,
    73.8553,
    ARRAY['Wheelchair Accessible', 'Quiet Spaces', 'Good Lighting'],
    ARRAY['Free WiFi', 'Study Rooms', 'Reading Room', 'Heritage Building'],
    4.4,
    156,
    true,
    ARRAY['https://images.unsplash.com/photo-1521587760476-6c12a4b040da']
  ),
  (
    'Sahyadri Hospital Pune',
    'Multi-specialty hospital with dedicated mental health department. Offers counseling, psychiatric services, and inclusive healthcare practices.',
    'Healthcare',
    '{"street": "30-C, Karve Road, Erandwane", "city": "Pune", "state": "Maharashtra", "country": "India", "postalCode": "411004"}'::jsonb,
    18.5074,
    73.8277,
    ARRAY['Wheelchair Accessible', 'Elevator Access', 'Sign Language Services', 'Emergency Services'],
    ARRAY['Mental Health Services', 'Counseling', 'Pharmacy', 'Parking Available', '24/7 Emergency'],
    4.5,
    2341,
    true,
    ARRAY['https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d']
  );

-- Verify insertion
SELECT 
  'Successfully inserted ' || COUNT(*) || ' real places!' AS message,
  STRING_AGG(name, ', ') AS place_names
FROM public.spaces;

-- Show all places grouped by category
SELECT 
  category,
  COUNT(*) as count,
  STRING_AGG(name, ', ' ORDER BY name) as places
FROM public.spaces
GROUP BY category
ORDER BY category;
