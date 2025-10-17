-- ================================================
-- SAFE SPACE FINDER - SAMPLE DATA SEED
-- ================================================
-- This script populates the database with realistic sample data
-- for development and testing purposes
-- ================================================

-- Note: This assumes you have at least one user in auth.users
-- You can create test users through Supabase Auth UI or API

-- ================================================
-- SAMPLE CRISIS RESOURCES
-- ================================================

INSERT INTO crisis_resources (name, type, description, phone_number, website, availability, languages, coverage_area, active) VALUES
  (
    'National Suicide Prevention Lifeline',
    'hotline',
    '24/7, free and confidential support for people in distress, prevention and crisis resources.',
    '988',
    'https://988lifeline.org',
    '24/7',
    ARRAY['English', 'Spanish'],
    'United States',
    true
  ),
  (
    'Crisis Text Line',
    'online_chat',
    'Free, 24/7 support for those in crisis. Text HOME to 741741 from anywhere in the US.',
    '741741',
    'https://www.crisistextline.org',
    '24/7',
    ARRAY['English', 'Spanish'],
    'United States',
    true
  ),
  (
    'SAMHSA National Helpline',
    'hotline',
    'Free, confidential, 24/7 treatment referral and information service for mental health and substance use disorders.',
    '1-800-662-4357',
    'https://www.samhsa.gov/find-help/national-helpline',
    '24/7',
    ARRAY['English', 'Spanish'],
    'United States',
    true
  ),
  (
    'The Trevor Project',
    'hotline',
    '24/7 crisis support services for LGBTQ+ young people.',
    '1-866-488-7386',
    'https://www.thetrevorproject.org',
    '24/7',
    ARRAY['English'],
    'United States',
    true
  ),
  (
    'Veterans Crisis Line',
    'hotline',
    'Free, confidential support for veterans in crisis and their families.',
    '988 (Press 1)',
    'https://www.veteranscrisisline.net',
    '24/7',
    ARRAY['English', 'Spanish'],
    'United States',
    true
  ),
  (
    'NAMI Helpline',
    'hotline',
    'National Alliance on Mental Illness information helpline for mental health questions and support.',
    '1-800-950-6264',
    'https://www.nami.org/help',
    'Mon-Fri 10am-10pm ET',
    ARRAY['English', 'Spanish'],
    'United States',
    true
  );

-- ================================================
-- SAMPLE MENTAL HEALTH PROVIDERS
-- ================================================

-- Provider 1: Individual Therapist (Anxiety & Depression Specialist)
INSERT INTO mental_health_providers (
  name, description, type,
  address, phone_numbers, email, website,
  licenses, credentials, specialties, treatment_approaches, populations_served,
  services_offered, session_formats, languages_spoken, accessibility_features,
  insurance_accepted, payment_methods, sliding_scale, price_per_session,
  verified, verification_level
) VALUES (
  'Dr. Sarah Johnson, PhD',
  'Licensed clinical psychologist specializing in anxiety disorders, depression, and trauma. I use evidence-based approaches tailored to each individual''s needs. My practice is inclusive and welcoming to all identities and backgrounds.',
  'individual_therapist',
  '{"street": "123 Main St, Suite 200", "city": "Seattle", "state": "WA", "zip": "98101", "country": "USA", "latitude": "47.6062", "longitude": "-122.3321"}'::jsonb,
  '{"primary": "206-555-0101", "emergency": "206-555-0102"}'::jsonb,
  'dr.johnson@mindfultherapy.com',
  'https://www.drsarahjohnson.com',
  '[{"type": "Clinical Psychologist", "number": "PSY12345", "state": "WA", "expiration": "2026-12-31"}]'::jsonb,
  '["PhD", "Licensed Clinical Psychologist"]'::jsonb,
  ARRAY['anxiety', 'depression', 'trauma', 'PTSD', 'stress_management'],
  ARRAY['CBT', 'DBT', 'EMDR', 'mindfulness'],
  ARRAY['adults', 'LGBTQ+', 'trauma_survivors'],
  '{"individual": true, "group": false, "family": false, "couples": false}'::jsonb,
  '{"in_person": true, "virtual": true, "hybrid": true}'::jsonb,
  ARRAY['English', 'Spanish'],
  ARRAY['wheelchair_accessible', 'elevator', 'gender_neutral_restroom'],
  ARRAY['Aetna', 'BlueCross BlueShield', 'UnitedHealthcare', 'Cigna'],
  ARRAY['insurance', 'credit_card', 'HSA'],
  true,
  '{"min": 150, "max": 200, "currency": "USD"}'::jsonb,
  true,
  'premium'
);

-- Provider 2: Community Mental Health Center
INSERT INTO mental_health_providers (
  name, description, type,
  address, phone_numbers, email, website,
  credentials, specialties, treatment_approaches, populations_served,
  services_offered, session_formats, languages_spoken, accessibility_features,
  insurance_accepted, payment_methods, sliding_scale, price_per_session,
  verified, verification_level, emergency_availability
) VALUES (
  'Seattle Community Mental Health Center',
  'Comprehensive mental health services for the community. We offer individual therapy, group sessions, crisis intervention, and medication management. Sliding scale fees available.',
  'community_center',
  '{"street": "456 Pike St", "city": "Seattle", "state": "WA", "zip": "98102", "country": "USA", "latitude": "47.6101", "longitude": "-122.3367"}'::jsonb,
  '{"primary": "206-555-0200", "emergency": "206-555-0911"}'::jsonb,
  'intake@seattlemhc.org',
  'https://www.seattlemhc.org',
  '["Licensed Mental Health Counselors", "Licensed Clinical Social Workers", "Psychiatrists"]'::jsonb,
  ARRAY['anxiety', 'depression', 'bipolar', 'schizophrenia', 'substance_abuse', 'crisis_intervention'],
  ARRAY['CBT', 'DBT', 'group_therapy', 'medication_management'],
  ARRAY['adults', 'teens', 'children', 'families', 'low_income', 'uninsured'],
  '{"individual": true, "group": true, "family": true, "couples": true}'::jsonb,
  '{"in_person": true, "virtual": true, "hybrid": false}'::jsonb,
  ARRAY['English', 'Spanish', 'Mandarin', 'Vietnamese'],
  ARRAY['wheelchair_accessible', 'elevator', 'parking', 'public_transit'],
  ARRAY['Medicaid', 'Medicare', 'most_major_insurance'],
  ARRAY['insurance', 'sliding_scale', 'payment_plans'],
  true,
  '{"min": 0, "max": 150, "currency": "USD"}'::jsonb,
  true,
  'enhanced',
  true
);

-- Provider 3: Online Therapy Service
INSERT INTO mental_health_providers (
  name, description, type,
  address, phone_numbers, email, website,
  credentials, specialties, treatment_approaches, populations_served,
  services_offered, session_formats, languages_spoken,
  insurance_accepted, payment_methods, sliding_scale, price_per_session,
  verified, verification_level
) VALUES (
  'MindSpace Virtual Therapy',
  'Affordable online therapy with licensed professionals. Get matched with a therapist who understands your needs. Flexible scheduling, including evenings and weekends.',
  'online_service',
  '{"street": "Online Only", "city": "Seattle", "state": "WA", "zip": "98101", "country": "USA", "latitude": "47.6062", "longitude": "-122.3321"}'::jsonb,
  '{"primary": "1-888-555-MIND"}'::jsonb,
  'support@mindspacetherapy.com',
  'https://www.mindspacetherapy.com',
  '["Licensed Therapists", "Licensed Counselors"]'::jsonb,
  ARRAY['anxiety', 'depression', 'relationship_issues', 'stress', 'life_transitions'],
  ARRAY['CBT', 'solution_focused', 'person_centered'],
  ARRAY['adults', 'teens', 'couples', 'LGBTQ+', 'remote_workers'],
  '{"individual": true, "group": false, "family": false, "couples": true}'::jsonb,
  '{"in_person": false, "virtual": true, "hybrid": false}'::jsonb,
  ARRAY['English'],
  ARRAY['Aetna', 'Cigna', 'UnitedHealthcare'],
  ARRAY['insurance', 'credit_card', 'subscription'],
  false,
  '{"min": 80, "max": 120, "currency": "USD"}'::jsonb,
  true,
  'basic'
);

-- Provider 4: LGBTQ+ Affirming Therapist
INSERT INTO mental_health_providers (
  name, description, type,
  address, phone_numbers, email, website,
  licenses, credentials, specialties, treatment_approaches, populations_served,
  services_offered, session_formats, languages_spoken, accessibility_features,
  insurance_accepted, payment_methods, sliding_scale, price_per_session,
  verified, verification_level
) VALUES (
  'Alex Chen, LMFT',
  'LGBTQ+ affirming therapist specializing in identity exploration, coming out support, and relationship counseling. I provide a safe, non-judgmental space for all gender identities and sexual orientations.',
  'individual_therapist',
  '{"street": "789 Broadway Ave E", "city": "Seattle", "state": "WA", "zip": "98102", "country": "USA", "latitude": "47.6205", "longitude": "-122.3212"}'::jsonb,
  '{"primary": "206-555-0303"}'::jsonb,
  'alex@prismtherapy.com',
  'https://www.prismtherapy.com',
  '[{"type": "Marriage and Family Therapist", "number": "MFT67890", "state": "WA", "expiration": "2027-06-30"}]'::jsonb,
  '["LMFT", "Certified LGBTQ+ Affirming Therapist"]'::jsonb,
  ARRAY['LGBTQ+_issues', 'identity', 'relationship_issues', 'anxiety', 'depression', 'family_conflict'],
  ARRAY['person_centered', 'narrative_therapy', 'emotionally_focused'],
  ARRAY['LGBTQ+', 'teens', 'young_adults', 'adults', 'couples', 'transgender', 'non_binary'],
  '{"individual": true, "group": false, "family": true, "couples": true}'::jsonb,
  '{"in_person": true, "virtual": true, "hybrid": true}'::jsonb,
  ARRAY['English'],
  ARRAY['gender_neutral_restroom', 'wheelchair_accessible', 'quiet_space'],
  ARRAY['Aetna', 'Premera', 'Regence'],
  ARRAY['insurance', 'credit_card', 'cash'],
  true,
  '{"min": 120, "max": 180, "currency": "USD"}'::jsonb,
  true,
  'premium'
);

-- Provider 5: Group Practice (Multiple Specialties)
INSERT INTO mental_health_providers (
  name, description, type,
  address, phone_numbers, email, website,
  credentials, specialties, treatment_approaches, populations_served,
  services_offered, session_formats, languages_spoken, accessibility_features,
  insurance_accepted, payment_methods, sliding_scale, price_per_session,
  verified, verification_level
) VALUES (
  'Emerald City Counseling Group',
  'Multi-specialty group practice with therapists specializing in various areas including anxiety, trauma, addiction, and family therapy. We offer comprehensive mental health services.',
  'group_practice',
  '{"street": "321 University Way NE", "city": "Seattle", "state": "WA", "zip": "98105", "country": "USA", "latitude": "47.6587", "longitude": "-122.3127"}'::jsonb,
  '{"primary": "206-555-0400", "fax": "206-555-0401"}'::jsonb,
  'info@emeraldcitycounseling.com',
  'https://www.emeraldcitycounseling.com',
  '["PhDs", "LMHCs", "LCSWs", "LMFTs"]'::jsonb,
  ARRAY['anxiety', 'depression', 'trauma', 'addiction', 'eating_disorders', 'OCD', 'family_therapy'],
  ARRAY['CBT', 'DBT', 'EMDR', 'psychodynamic', 'family_systems'],
  ARRAY['children', 'teens', 'adults', 'families', 'couples'],
  '{"individual": true, "group": true, "family": true, "couples": true}'::jsonb,
  '{"in_person": true, "virtual": true, "hybrid": true}'::jsonb,
  ARRAY['English', 'Spanish', 'Korean'],
  ARRAY['wheelchair_accessible', 'elevator', 'parking', 'waiting_room'],
  ARRAY['most_major_insurance', 'Medicare'],
  ARRAY['insurance', 'credit_card', 'HSA', 'FSA'],
  true,
  '{"min": 130, "max": 220, "currency": "USD"}'::jsonb,
  true,
  'enhanced'
);

-- ================================================
-- SAMPLE SUPPORT GROUPS
-- ================================================

-- Note: These will need user_profiles to exist first
-- You'll need to create at least one user profile manually first
-- For now, we'll comment this out and you can add it later

/*
-- Example support group (uncomment and add real user IDs after creating user profiles)
INSERT INTO support_groups (
  name, description, category, facilitator_id,
  meeting_schedule, meeting_link,
  is_private, max_members, requires_approval, is_active
) VALUES (
  'Anxiety Support Circle',
  'A supportive space for individuals dealing with anxiety. Share experiences, coping strategies, and mutual support.',
  'anxiety-depression',
  'YOUR_USER_ID_HERE'::uuid,
  'Every Wednesday at 7:00 PM PST',
  'https://meet.example.com/anxiety-support',
  false,
  20,
  false,
  true
);
*/

-- ================================================
-- HELPER QUERIES FOR TESTING
-- ================================================

-- View all providers
-- SELECT name, type, verified, (address->>'city') as city FROM mental_health_providers;

-- View all crisis resources
-- SELECT name, type, phone_number, availability FROM crisis_resources;

-- View forum categories
-- SELECT * FROM forum_categories;

-- ================================================
-- COMPLETION MESSAGE
-- ================================================

DO $$
BEGIN
  RAISE NOTICE '✅ Seed data inserted successfully!';
  RAISE NOTICE '';
  RAISE NOTICE '📊 Summary:';
  RAISE NOTICE '  - % crisis resources', (SELECT COUNT(*) FROM crisis_resources);
  RAISE NOTICE '  - % mental health providers', (SELECT COUNT(*) FROM mental_health_providers);
  RAISE NOTICE '  - % forum categories', (SELECT COUNT(*) FROM forum_categories);
  RAISE NOTICE '';
  RAISE NOTICE '🎯 Next steps:';
  RAISE NOTICE '  1. Create user profiles through Supabase Auth';
  RAISE NOTICE '  2. Test the API endpoints: npm run dev';
  RAISE NOTICE '  3. Visit http://localhost:3001 to see providers';
END $$;
