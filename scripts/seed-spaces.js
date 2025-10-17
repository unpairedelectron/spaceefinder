/**
 * Seed Spaces Script
 * Creates sample safe spaces in the database for testing
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const sampleSpaces = [
  {
    name: 'Café Harmony',
    description: 'A welcoming space for all with focus on accessibility and quiet corners. We pride ourselves on creating an inclusive environment where everyone feels safe, comfortable, and valued.',
    category: 'restaurant_cafe',
    address: '123 Main Street',
    city: 'Seattle',
    state: 'WA',
    zip_code: '98101',
    country: 'USA',
    phone: '(206) 555-0101',
    website: 'https://cafeharmony.example.com',
    coordinates: { latitude: 47.6062, longitude: -122.3321 },
    hours: {
      monday: { open: '07:00', close: '21:00' },
      tuesday: { open: '07:00', close: '21:00' },
      wednesday: { open: '07:00', close: '21:00' },
      thursday: { open: '07:00', close: '21:00' },
      friday: { open: '07:00', close: '21:00' },
      saturday: { open: '08:00', close: '22:00' },
      sunday: { open: '08:00', close: '22:00' }
    },
    price_range: '$$',
    features: {
      accessibility: ['wheelchair_ramp', 'accessible_restrooms', 'automatic_doors'],
      inclusion: ['lgbtq_friendly', 'gender_neutral_facilities', 'multilingual_support'],
      neurodiversity: ['quiet_environment', 'sensory_friendly', 'low_stimulation_areas'],
      safety: ['well_lit', 'clean_facilities', 'staff_training']
    },
    average_rating: 4.2,
    total_reviews: 124,
    verified: true,
    is_active: true
  },
  {
    name: 'Central Library',
    description: 'Quiet study spaces and accessible facilities with dedicated quiet zones and wheelchair accessibility.',
    category: 'library_education',
    address: '456 Oak Avenue',
    city: 'Seattle',
    state: 'WA',
    zip_code: '98101',
    country: 'USA',
    phone: '(206) 555-0102',
    website: 'https://centrallibrary.example.com',
    coordinates: { latitude: 47.6082, longitude: -122.3341 },
    hours: {
      monday: { open: '09:00', close: '20:00' },
      tuesday: { open: '09:00', close: '20:00' },
      wednesday: { open: '09:00', close: '20:00' },
      thursday: { open: '09:00', close: '20:00' },
      friday: { open: '09:00', close: '18:00' },
      saturday: { open: '10:00', close: '17:00' },
      sunday: { closed: true }
    },
    price_range: '$',
    features: {
      accessibility: ['wheelchair_ramp', 'accessible_restrooms', 'elevator_access', 'wide_aisles'],
      inclusion: ['lgbtq_friendly', 'multilingual_support', 'all_ages_welcome'],
      neurodiversity: ['quiet_environment', 'low_stimulation_areas', 'clear_navigation', 'sensory_friendly'],
      safety: ['well_lit', 'security_presence', 'clean_facilities', 'emergency_exits']
    },
    average_rating: 4.7,
    total_reviews: 89,
    verified: true,
    is_active: true
  },
  {
    name: 'Serenity Park',
    description: 'Beautiful outdoor space with accessible paths, quiet zones, and inclusive playground equipment.',
    category: 'park_recreation',
    address: '789 Park Lane',
    city: 'Seattle',
    state: 'WA',
    zip_code: '98102',
    country: 'USA',
    phone: '(206) 555-0103',
    website: 'https://serenitypark.example.com',
    coordinates: { latitude: 47.6142, longitude: -122.3201 },
    hours: {
      monday: { open: '06:00', close: '22:00' },
      tuesday: { open: '06:00', close: '22:00' },
      wednesday: { open: '06:00', close: '22:00' },
      thursday: { open: '06:00', close: '22:00' },
      friday: { open: '06:00', close: '22:00' },
      saturday: { open: '06:00', close: '22:00' },
      sunday: { open: '06:00', close: '22:00' }
    },
    price_range: '$',
    features: {
      accessibility: ['wheelchair_accessible_paths', 'accessible_parking', 'accessible_restrooms'],
      inclusion: ['lgbtq_friendly', 'family_friendly', 'pet_friendly', 'all_ages_welcome'],
      neurodiversity: ['quiet_zones', 'sensory_garden', 'low_stimulation_areas'],
      safety: ['well_lit', 'security_presence', 'emergency_call_boxes']
    },
    average_rating: 4.5,
    total_reviews: 67,
    verified: true,
    is_active: true
  },
  {
    name: 'Mindful Yoga Studio',
    description: 'Inclusive yoga and wellness center offering classes for all abilities and body types.',
    category: 'fitness_wellness',
    address: '321 Wellness Way',
    city: 'Seattle',
    state: 'WA',
    zip_code: '98103',
    country: 'USA',
    phone: '(206) 555-0104',
    website: 'https://mindfulyoga.example.com',
    coordinates: { latitude: 47.6502, longitude: -122.3511 },
    hours: {
      monday: { open: '06:00', close: '21:00' },
      tuesday: { open: '06:00', close: '21:00' },
      wednesday: { open: '06:00', close: '21:00' },
      thursday: { open: '06:00', close: '21:00' },
      friday: { open: '06:00', close: '21:00' },
      saturday: { open: '08:00', close: '18:00' },
      sunday: { open: '08:00', close: '18:00' }
    },
    price_range: '$$',
    features: {
      accessibility: ['wheelchair_ramp', 'accessible_restrooms', 'accessible_parking'],
      inclusion: ['lgbtq_friendly', 'gender_neutral_facilities', 'body_positive', 'all_abilities_classes'],
      neurodiversity: ['quiet_spaces', 'low_stimulation_classes', 'sensory_friendly'],
      safety: ['well_lit', 'clean_facilities', 'staff_training', 'security_presence']
    },
    average_rating: 4.8,
    total_reviews: 145,
    verified: true,
    is_active: true
  },
  {
    name: 'Community Arts Center',
    description: 'Inclusive arts and cultural center with programs for all ages and abilities.',
    category: 'arts_culture',
    address: '555 Creative Boulevard',
    city: 'Seattle',
    state: 'WA',
    zip_code: '98104',
    country: 'USA',
    phone: '(206) 555-0105',
    website: 'https://communityarts.example.com',
    coordinates: { latitude: 47.6022, longitude: -122.3281 },
    hours: {
      monday: { open: '10:00', close: '20:00' },
      tuesday: { open: '10:00', close: '20:00' },
      wednesday: { open: '10:00', close: '20:00' },
      thursday: { open: '10:00', close: '20:00' },
      friday: { open: '10:00', close: '22:00' },
      saturday: { open: '10:00', close: '22:00' },
      sunday: { open: '12:00', close: '18:00' }
    },
    price_range: '$$',
    features: {
      accessibility: ['wheelchair_ramp', 'elevator_access', 'accessible_restrooms', 'wide_aisles', 'accessible_parking'],
      inclusion: ['lgbtq_friendly', 'gender_neutral_facilities', 'multilingual_support', 'all_ages_welcome'],
      neurodiversity: ['quiet_zones', 'sensory_friendly_events', 'clear_navigation'],
      safety: ['well_lit', 'security_presence', 'clean_facilities', 'staff_training']
    },
    average_rating: 4.6,
    total_reviews: 98,
    verified: true,
    is_active: true
  }
];

async function seedSpaces() {
  console.log('\n🌱 Seeding Safe Spaces...\n');

  try {
    // Check connection
    const { error: testError } = await supabase
      .from('spaces')
      .select('count')
      .limit(1);

    if (testError) {
      if (testError.code === '42P01') {
        console.error('❌ Table "spaces" does not exist!');
        console.error('   Please run the schema.sql file first.');
        console.error('   Run: node scripts/setup-database.js');
        process.exit(1);
      }
      throw testError;
    }

    console.log('✅ Database connection successful\n');

    // Insert spaces
    console.log(`📍 Inserting ${sampleSpaces.length} sample spaces...\n`);

    for (const space of sampleSpaces) {
      console.log(`   • ${space.name}...`);
      
      const { data, error } = await supabase
        .from('spaces')
        .insert(space)
        .select()
        .single();

      if (error) {
        console.error(`     ❌ Failed: ${error.message}`);
        if (error.code === '23505') {
          console.error('     (Space may already exist)');
        }
      } else {
        console.log(`     ✅ Created (ID: ${data.id})`);
      }
    }

    console.log('\n✅ Seeding complete!\n');
    console.log('🎯 Next steps:');
    console.log('   • Visit http://localhost:3000/spaces to see your spaces');
    console.log('   • Visit http://localhost:3000/search to search for spaces');
    console.log('   • Run: node scripts/seed-reviews.js to add sample reviews\n');

  } catch (error) {
    console.error('\n❌ Error during seeding:', error.message);
    if (error.details) {
      console.error('   Details:', error.details);
    }
    if (error.hint) {
      console.error('   Hint:', error.hint);
    }
    process.exit(1);
  }
}

seedSpaces();
