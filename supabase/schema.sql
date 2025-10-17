-- ================================================
-- MENTAL HEALTH PLATFORM - COMPREHENSIVE DATABASE SCHEMA
-- Built for Supabase PostgreSQL
-- ================================================

-- Enable required PostgreSQL extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For fuzzy text search
CREATE EXTENSION IF NOT EXISTS "fuzzystrmatch"; -- For phonetic matching

-- ================================================
-- USER PROFILES & AUTHENTICATION
-- ================================================

CREATE TABLE user_profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  -- Basic Information
  display_name VARCHAR(100) NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  date_of_birth DATE,
  gender VARCHAR(50),
  preferred_pronouns VARCHAR(50),
  
  -- Contact Information
  phone_number VARCHAR(20),
  phone_verified BOOLEAN DEFAULT FALSE,
  backup_email VARCHAR(255),
  
  -- Location
  timezone VARCHAR(50) DEFAULT 'UTC',
  country_code VARCHAR(2),
  postal_code VARCHAR(20),
  
  -- Preferences
  communication_preferences JSONB DEFAULT '{
    "email_notifications": true,
    "sms_notifications": false,
    "newsletter": false,
    "marketing_emails": false
  }'::jsonb,
  
  -- Mental Health Specific Search Preferences
  search_preferences JSONB DEFAULT '{
    "therapy_types": [],
    "specialties": [],
    "modalities": ["in_person", "virtual"],
    "price_range": {"min": 0, "max": 300},
    "insurance_providers": []
  }'::jsonb,
  
  -- Privacy & Security
  privacy_settings JSONB DEFAULT '{
    "profile_visibility": "private",
    "review_anonymity": false,
    "data_sharing": false
  }'::jsonb,
  
  -- System
  verification_status VARCHAR(20) DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  trust_score INTEGER DEFAULT 50 CHECK (trust_score BETWEEN 0 AND 100),
  role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'provider', 'admin', 'moderator')),
  metadata JSONB DEFAULT '{}'::jsonb,
  last_active TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================
-- MENTAL HEALTH PROVIDERS
-- ================================================

CREATE TABLE mental_health_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Basic Info
  name VARCHAR(200) NOT NULL,
  description TEXT,
  type VARCHAR(50) NOT NULL CHECK (type IN (
    'individual_therapist', 'group_practice', 'community_center', 
    'crisis_center', 'support_group', 'hospital', 'online_service'
  )),
  
  -- Contact & Location
  address JSONB NOT NULL, -- {street, city, state, zip, country, coordinates: {lat, lng}}
  phone_numbers JSONB, -- {primary, emergency, fax}
  email VARCHAR(255),
  website VARCHAR(500),
  location GEOGRAPHY(POINT, 4326), -- PostGIS geography column for efficient spatial queries
  
  -- Professional Details
  licenses JSONB, -- [{type, number, state, expiration}]
  credentials JSONB, -- [MD, PhD, LCSW, etc.]
  specialties TEXT[], -- [anxiety, depression, trauma, etc.]
  treatment_approaches TEXT[], -- [CBT, DBT, psychodynamic, etc.]
  populations_served TEXT[], -- [adults, teens, LGBTQ+, etc.]
  
  -- Services & Logistics
  services_offered JSONB DEFAULT '{
    "individual": true,
    "group": false,
    "family": false,
    "couples": false
  }'::jsonb,
  session_formats JSONB DEFAULT '{
    "in_person": true,
    "virtual": false,
    "hybrid": false
  }'::jsonb,
  languages_spoken VARCHAR(50)[],
  accessibility_features TEXT[], -- [wheelchair, hearing_aids, etc.]
  
  -- Financial
  insurance_accepted TEXT[],
  payment_methods TEXT[],
  sliding_scale BOOLEAN DEFAULT FALSE,
  price_per_session JSONB, -- {min, max, currency}
  
  -- Verification & Quality
  verified BOOLEAN DEFAULT FALSE,
  verification_level VARCHAR(20) DEFAULT 'basic' CHECK (verification_level IN ('basic', 'enhanced', 'premium')),
  verification_data JSONB, -- License verification, etc.
  quality_indicators JSONB DEFAULT '{
    "response_rate": 0,
    "average_rating": 0,
    "total_reviews": 0
  }'::jsonb,
  
  -- Availability
  availability_schedule JSONB,
  appointment_lead_time INTEGER DEFAULT 24, -- hours
  emergency_availability BOOLEAN DEFAULT FALSE,
  
  -- Media
  image_url TEXT,
  images TEXT[],
  
  -- Metadata
  created_by UUID REFERENCES user_profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  last_verified TIMESTAMPTZ,
  
  -- Search Optimization
  search_vector TSVECTOR,
  
  -- Constraints
  CONSTRAINT valid_location CHECK (
    (address->>'latitude') IS NOT NULL AND
    (address->>'longitude') IS NOT NULL
  )
);

-- Create spatial index for efficient geographic queries
CREATE INDEX idx_providers_location ON mental_health_providers USING GIST (location);

-- Create GiST index for full-text search
CREATE INDEX idx_providers_search ON mental_health_providers USING GIN(search_vector);

-- Create indexes for common queries
CREATE INDEX idx_providers_type ON mental_health_providers(type);
CREATE INDEX idx_providers_verified ON mental_health_providers(verified);
CREATE INDEX idx_providers_specialties ON mental_health_providers USING GIN(specialties);
CREATE INDEX idx_providers_treatment ON mental_health_providers USING GIN(treatment_approaches);

-- ================================================
-- PROVIDER REVIEWS
-- ================================================

CREATE TABLE provider_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID REFERENCES mental_health_providers(id) ON DELETE CASCADE,
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  
  -- Rating Dimensions
  overall_rating INTEGER NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
  rating_breakdown JSONB DEFAULT '{
    "professionalism": 5,
    "effectiveness": 5,
    "communication": 5,
    "accessibility": 5,
    "environment": 5
  }'::jsonb,
  
  -- Review Content
  title VARCHAR(200),
  comment TEXT,
  anonymous BOOLEAN DEFAULT FALSE,
  
  -- Experience Context
  session_type VARCHAR(50), -- individual, group, etc.
  session_count INTEGER DEFAULT 1,
  duration_weeks INTEGER,
  conditions_treated TEXT[],
  
  -- Moderation & Quality
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'flagged')),
  moderation_notes TEXT,
  sentiment_score DECIMAL(3,2) CHECK (sentiment_score BETWEEN -1 AND 1),
  helpful_votes INTEGER DEFAULT 0,
  report_count INTEGER DEFAULT 0,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Provider Response
  provider_response TEXT,
  response_date TIMESTAMPTZ,
  responded_by UUID REFERENCES user_profiles(id),
  
  -- Uniqueness constraint: one review per user per provider
  UNIQUE(provider_id, user_id)
);

CREATE INDEX idx_reviews_provider_status ON provider_reviews(provider_id, status);
CREATE INDEX idx_reviews_user ON provider_reviews(user_id);
CREATE INDEX idx_reviews_rating ON provider_reviews(overall_rating);

-- ================================================
-- APPOINTMENTS & SCHEDULING
-- ================================================

CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID REFERENCES mental_health_providers(id) ON DELETE CASCADE,
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  
  -- Appointment Details
  type VARCHAR(50) NOT NULL CHECK (type IN ('initial', 'followup', 'emergency', 'group')),
  format VARCHAR(20) NOT NULL CHECK (format IN ('in_person', 'virtual', 'phone')),
  status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN (
    'scheduled', 'confirmed', 'completed', 'cancelled', 'no_show', 'rescheduled'
  )),
  
  -- Timing
  scheduled_start TIMESTAMPTZ NOT NULL,
  scheduled_end TIMESTAMPTZ NOT NULL,
  timezone VARCHAR(50) NOT NULL,
  actual_start TIMESTAMPTZ,
  actual_end TIMESTAMPTZ,
  
  -- Session Details
  concerns_discussed TEXT[],
  goals TEXT[],
  session_notes TEXT, -- Only visible to provider and user
  user_feedback TEXT, -- Post-session feedback
  
  -- Logistics
  location_details JSONB, -- Physical address or virtual meeting link
  reminder_sent BOOLEAN DEFAULT FALSE,
  preparation_materials_sent BOOLEAN DEFAULT FALSE,
  
  -- Payment
  payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded', 'waived')),
  session_fee DECIMAL(10,2),
  insurance_used BOOLEAN DEFAULT FALSE,
  insurance_claim_id VARCHAR(100),
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  cancelled_at TIMESTAMPTZ,
  cancellation_reason TEXT,
  
  -- Constraints
  CONSTRAINT valid_appointment_duration CHECK (
    scheduled_end > scheduled_start AND
    EXTRACT(EPOCH FROM (scheduled_end - scheduled_start)) <= 14400 -- 4 hours max
  )
);

CREATE INDEX idx_appointments_user_date ON appointments(user_id, scheduled_start);
CREATE INDEX idx_appointments_provider_date ON appointments(provider_id, scheduled_start);
CREATE INDEX idx_appointments_status ON appointments(status);

-- ================================================
-- FAVORITES & USER INTERACTIONS
-- ================================================

CREATE TABLE user_favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  provider_id UUID REFERENCES mental_health_providers(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, provider_id)
);

CREATE INDEX idx_favorites_user ON user_favorites(user_id);

-- ================================================
-- CRISIS RESOURCES
-- ================================================

CREATE TABLE crisis_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('hotline', 'crisis_center', 'emergency_service', 'online_chat')),
  description TEXT,
  phone_number VARCHAR(20),
  website VARCHAR(500),
  availability VARCHAR(100), -- "24/7", "Business hours", etc.
  languages TEXT[],
  location GEOGRAPHY(POINT, 4326),
  coverage_area TEXT, -- "National", "State-wide", etc.
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================
-- ANALYTICS & TRACKING
-- ================================================

CREATE TABLE search_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id),
  query TEXT,
  filters JSONB,
  results_count INTEGER,
  clicked_provider_id UUID REFERENCES mental_health_providers(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_search_analytics_date ON search_analytics(created_at);
CREATE INDEX idx_search_analytics_user ON search_analytics(user_id);

-- ================================================
-- FUNCTIONS & TRIGGERS
-- ================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to all relevant tables
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_providers_updated_at BEFORE UPDATE ON mental_health_providers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON provider_reviews
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON appointments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to update provider search vector
CREATE OR REPLACE FUNCTION update_provider_search_vector()
RETURNS TRIGGER AS $$
BEGIN
    NEW.search_vector := 
        setweight(to_tsvector('english', COALESCE(NEW.name, '')), 'A') ||
        setweight(to_tsvector('english', COALESCE(NEW.description, '')), 'B') ||
        setweight(to_tsvector('english', COALESCE(array_to_string(NEW.specialties, ' '), '')), 'A') ||
        setweight(to_tsvector('english', COALESCE(array_to_string(NEW.treatment_approaches, ' '), '')), 'C');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_provider_search BEFORE INSERT OR UPDATE ON mental_health_providers
    FOR EACH ROW EXECUTE FUNCTION update_provider_search_vector();

-- Function to update location geography from address JSONB
CREATE OR REPLACE FUNCTION update_provider_location()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.address IS NOT NULL AND 
       NEW.address->>'latitude' IS NOT NULL AND 
       NEW.address->>'longitude' IS NOT NULL THEN
        NEW.location := ST_SetSRID(
            ST_MakePoint(
                (NEW.address->>'longitude')::DECIMAL,
                (NEW.address->>'latitude')::DECIMAL
            ),
            4326
        )::geography;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_provider_location_trigger BEFORE INSERT OR UPDATE ON mental_health_providers
    FOR EACH ROW EXECUTE FUNCTION update_provider_location();

-- ================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ================================================

-- Enable RLS on all tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE provider_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE crisis_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_analytics ENABLE ROW LEVEL SECURITY;

-- User Profiles Policies
CREATE POLICY "Users can view own profile" ON user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON user_profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Public can view limited profile info" ON user_profiles
  FOR SELECT USING (
    auth.uid() <> id AND 
    (privacy_settings->>'profile_visibility')::TEXT IN ('public', 'limited')
  );

-- Provider Policies
CREATE POLICY "Anyone can view verified providers" ON mental_health_providers
  FOR SELECT USING (verified = true);

CREATE POLICY "Owners can manage their listings" ON mental_health_providers
  FOR ALL USING (auth.uid() = created_by);

CREATE POLICY "Authenticated users can create providers" ON mental_health_providers
  FOR INSERT WITH CHECK (auth.uid() = created_by);

-- Review Policies
CREATE POLICY "Anyone can view approved reviews" ON provider_reviews
  FOR SELECT USING (status = 'approved');

CREATE POLICY "Users can create reviews" ON provider_reviews
  FOR INSERT WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM appointments 
      WHERE provider_id = provider_reviews.provider_id 
      AND user_id = auth.uid() 
      AND status = 'completed'
    )
  );

CREATE POLICY "Users can update own reviews" ON provider_reviews
  FOR UPDATE USING (auth.uid() = user_id);

-- Appointment Policies
CREATE POLICY "Users can view own appointments" ON appointments
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Providers can view their appointments" ON appointments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM mental_health_providers 
      WHERE id = appointments.provider_id 
      AND created_by = auth.uid()
    )
  );

CREATE POLICY "Users can create appointments" ON appointments
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Favorites Policies
CREATE POLICY "Users can manage own favorites" ON user_favorites
  FOR ALL USING (auth.uid() = user_id);

-- Crisis Resources - Public read
CREATE POLICY "Anyone can view active crisis resources" ON crisis_resources
  FOR SELECT USING (active = true);

-- ================================================
-- VIEWS FOR COMMON QUERIES
-- ================================================

-- Provider summary view with aggregated data
CREATE OR REPLACE VIEW provider_summary AS
SELECT 
  p.*,
  COALESCE(AVG(r.overall_rating), 0) as average_rating,
  COUNT(DISTINCT r.id) as review_count,
  COUNT(DISTINCT CASE WHEN r.status = 'approved' THEN r.id END) as approved_review_count,
  COUNT(DISTINCT a.id) as total_appointments,
  COUNT(DISTINCT CASE WHEN a.status = 'completed' THEN a.id END) as completed_appointments
FROM mental_health_providers p
LEFT JOIN provider_reviews r ON p.id = r.provider_id
LEFT JOIN appointments a ON p.id = a.provider_id
GROUP BY p.id;

-- ================================================
-- COMMUNITY FEATURES - FORUMS & SUPPORT GROUPS
-- ================================================

-- Forum categories (predefined)
CREATE TABLE forum_categories (
  id TEXT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  icon TEXT,
  post_count INTEGER DEFAULT 0,
  requires_moderation BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Forum posts
CREATE TABLE forum_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id TEXT NOT NULL REFERENCES forum_categories(id),
  author_id UUID NOT NULL REFERENCES user_profiles(id),
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  
  -- Engagement metrics
  view_count INTEGER DEFAULT 0,
  like_count INTEGER DEFAULT 0,
  reply_count INTEGER DEFAULT 0,
  
  -- Moderation
  is_pinned BOOLEAN DEFAULT FALSE,
  is_locked BOOLEAN DEFAULT FALSE,
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMPTZ,
  requires_review BOOLEAN DEFAULT FALSE,
  
  -- Crisis detection
  contains_crisis_keywords BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Post replies (nested comments)
CREATE TABLE post_replies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES forum_posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES user_profiles(id),
  parent_reply_id UUID REFERENCES post_replies(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  
  -- Engagement
  like_count INTEGER DEFAULT 0,
  
  -- Moderation
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Post/Reply likes
CREATE TABLE content_likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES user_profiles(id),
  content_type VARCHAR(20) NOT NULL CHECK (content_type IN ('post', 'reply')),
  content_id UUID NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, content_type, content_id)
);

-- Support groups
CREATE TABLE support_groups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(50) NOT NULL,
  facilitator_id UUID NOT NULL REFERENCES user_profiles(id),
  
  -- Meeting details
  meeting_schedule VARCHAR(255), -- e.g., "Wednesdays at 7:00 PM EST"
  meeting_link TEXT,
  
  -- Group settings
  is_private BOOLEAN DEFAULT FALSE,
  max_members INTEGER DEFAULT 50,
  member_count INTEGER DEFAULT 0,
  requires_approval BOOLEAN DEFAULT FALSE,
  
  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Group memberships
CREATE TABLE group_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES support_groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES user_profiles(id),
  role VARCHAR(20) DEFAULT 'member' CHECK (role IN ('facilitator', 'moderator', 'member')),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(group_id, user_id)
);

-- Content reports (moderation)
CREATE TABLE content_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  content_type VARCHAR(20) NOT NULL CHECK (content_type IN ('post', 'reply', 'user', 'group')),
  content_id UUID NOT NULL,
  reported_by UUID NOT NULL REFERENCES user_profiles(id),
  reason VARCHAR(50) NOT NULL CHECK (reason IN (
    'spam', 'harassment', 'inappropriate', 'misinformation', 
    'crisis_concern', 'other'
  )),
  description TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'reviewing', 'resolved', 'dismissed')),
  reviewed_by UUID REFERENCES user_profiles(id),
  reviewed_at TIMESTAMPTZ,
  action_taken TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Moderation actions log
CREATE TABLE moderation_actions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  content_type VARCHAR(20) NOT NULL,
  content_id UUID NOT NULL,
  moderator_id UUID NOT NULL REFERENCES user_profiles(id),
  action VARCHAR(20) NOT NULL CHECK (action IN ('warn', 'hide', 'delete', 'ban', 'restore')),
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================
-- COMMUNITY INDEXES
-- ================================================

CREATE INDEX idx_forum_posts_category ON forum_posts(category_id);
CREATE INDEX idx_forum_posts_author ON forum_posts(author_id);
CREATE INDEX idx_forum_posts_created ON forum_posts(created_at DESC);
CREATE INDEX idx_forum_posts_tags ON forum_posts USING GIN(tags);
CREATE INDEX idx_forum_posts_deleted ON forum_posts(is_deleted) WHERE is_deleted = FALSE;

CREATE INDEX idx_post_replies_post ON post_replies(post_id);
CREATE INDEX idx_post_replies_author ON post_replies(author_id);
CREATE INDEX idx_post_replies_parent ON post_replies(parent_reply_id);

CREATE INDEX idx_content_likes_user ON content_likes(user_id);
CREATE INDEX idx_content_likes_content ON content_likes(content_type, content_id);

CREATE INDEX idx_support_groups_category ON support_groups(category);
CREATE INDEX idx_support_groups_active ON support_groups(is_active) WHERE is_active = TRUE;

CREATE INDEX idx_group_members_group ON group_members(group_id);
CREATE INDEX idx_group_members_user ON group_members(user_id);

CREATE INDEX idx_content_reports_status ON content_reports(status);
CREATE INDEX idx_content_reports_type ON content_reports(content_type, content_id);

-- ================================================
-- COMMUNITY RLS POLICIES
-- ================================================

-- Forum categories are public
ALTER TABLE forum_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view forum categories" ON forum_categories
  FOR SELECT USING (true);

-- Forum posts
ALTER TABLE forum_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view non-deleted posts" ON forum_posts
  FOR SELECT USING (is_deleted = FALSE);

CREATE POLICY "Authenticated users can create posts" ON forum_posts
  FOR INSERT WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update own posts" ON forum_posts
  FOR UPDATE USING (auth.uid() = author_id);

CREATE POLICY "Users can delete own posts" ON forum_posts
  FOR DELETE USING (auth.uid() = author_id);

-- Post replies
ALTER TABLE post_replies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view non-deleted replies" ON post_replies
  FOR SELECT USING (is_deleted = FALSE);

CREATE POLICY "Authenticated users can create replies" ON post_replies
  FOR INSERT WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update own replies" ON post_replies
  FOR UPDATE USING (auth.uid() = author_id);

CREATE POLICY "Users can delete own replies" ON post_replies
  FOR DELETE USING (auth.uid() = author_id);

-- Content likes
ALTER TABLE content_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all likes" ON content_likes
  FOR SELECT USING (true);

CREATE POLICY "Users can manage own likes" ON content_likes
  FOR ALL USING (auth.uid() = user_id);

-- Support groups
ALTER TABLE support_groups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public groups are visible to all" ON support_groups
  FOR SELECT USING (is_private = FALSE OR EXISTS (
    SELECT 1 FROM group_members 
    WHERE group_id = support_groups.id 
    AND user_id = auth.uid()
  ));

CREATE POLICY "Authenticated users can create groups" ON support_groups
  FOR INSERT WITH CHECK (auth.uid() = facilitator_id);

CREATE POLICY "Facilitators can update groups" ON support_groups
  FOR UPDATE USING (auth.uid() = facilitator_id);

-- Group members
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view group membership" ON group_members
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM group_members gm
    WHERE gm.group_id = group_members.group_id
    AND gm.user_id = auth.uid()
  ));

CREATE POLICY "Users can join groups" ON group_members
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave groups" ON group_members
  FOR DELETE USING (auth.uid() = user_id);

-- Content reports
ALTER TABLE content_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can create reports" ON content_reports
  FOR INSERT WITH CHECK (auth.uid() = reported_by);

CREATE POLICY "Users can view own reports" ON content_reports
  FOR SELECT USING (auth.uid() = reported_by);

-- Moderation actions (moderators only - implement role check)
ALTER TABLE moderation_actions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view moderation actions" ON moderation_actions
  FOR SELECT USING (true);

-- ================================================
-- COMMUNITY FUNCTIONS
-- ================================================

-- Function to increment post reply count
CREATE OR REPLACE FUNCTION increment_post_replies()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE forum_posts 
  SET reply_count = reply_count + 1
  WHERE id = NEW.post_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_increment_post_replies
  AFTER INSERT ON post_replies
  FOR EACH ROW
  EXECUTE FUNCTION increment_post_replies();

-- Function to decrement post reply count
CREATE OR REPLACE FUNCTION decrement_post_replies()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE forum_posts 
  SET reply_count = reply_count - 1
  WHERE id = OLD.post_id;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_decrement_post_replies
  AFTER DELETE ON post_replies
  FOR EACH ROW
  EXECUTE FUNCTION decrement_post_replies();

-- Function to increment group members
CREATE OR REPLACE FUNCTION increment_group_members()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE support_groups 
  SET member_count = member_count + 1
  WHERE id = NEW.group_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_increment_group_members
  AFTER INSERT ON group_members
  FOR EACH ROW
  EXECUTE FUNCTION increment_group_members();

-- Function to decrement group members
CREATE OR REPLACE FUNCTION decrement_group_members()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE support_groups 
  SET member_count = member_count - 1
  WHERE id = OLD.group_id;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_decrement_group_members
  AFTER DELETE ON group_members
  FOR EACH ROW
  EXECUTE FUNCTION decrement_group_members();

-- Callable function for RPC
CREATE OR REPLACE FUNCTION decrement_group_members(group_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE support_groups 
  SET member_count = GREATEST(0, member_count - 1)
  WHERE id = group_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Insert default forum categories
INSERT INTO forum_categories (id, name, description, icon) VALUES
  ('anxiety-depression', 'Anxiety & Depression', 'Share experiences and coping strategies for anxiety and depression', '😌'),
  ('recovery', 'Recovery & Healing', 'Stories of recovery, healing journeys, and hope', '🌱'),
  ('relationships', 'Relationships & Social', 'Navigating relationships, social anxiety, and connection', '💝'),
  ('lgbtq', 'LGBTQ+ Mental Health', 'Safe space for LGBTQ+ mental health discussions', '🏳️‍🌈'),
  ('veterans', 'Veterans & PTSD', 'Support for veterans and PTSD experiences', '🎖️'),
  ('caregivers', 'Caregivers & Support', 'For those supporting loved ones with mental health challenges', '🤝')
ON CONFLICT (id) DO NOTHING;

-- ================================================
-- TELEHEALTH SESSIONS
-- ================================================

-- Telehealth sessions table
CREATE TABLE telehealth_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  appointment_id UUID NOT NULL REFERENCES appointments(id),
  provider_id UUID NOT NULL REFERENCES mental_health_providers(id),
  client_id UUID NOT NULL REFERENCES user_profiles(id),
  
  -- Room details
  room_name VARCHAR(255) NOT NULL UNIQUE,
  room_url TEXT NOT NULL,
  
  -- Scheduling
  scheduled_start_time TIMESTAMPTZ NOT NULL,
  scheduled_end_time TIMESTAMPTZ NOT NULL,
  actual_start_time TIMESTAMPTZ,
  actual_end_time TIMESTAMPTZ,
  
  -- Status
  status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN (
    'scheduled', 'waiting', 'in-progress', 'completed', 'cancelled'
  )),
  
  -- Recording
  recording_enabled BOOLEAN DEFAULT FALSE,
  recording_consent JSONB DEFAULT '{"provider": false, "client": false}'::jsonb,
  recording_url TEXT,
  
  -- Participants tracking
  participants JSONB DEFAULT '[]'::jsonb,
  
  -- Session notes (separate table below)
  session_notes TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Session notes (encrypted, provider-only)
CREATE TABLE session_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES telehealth_sessions(id) ON DELETE CASCADE,
  provider_id UUID NOT NULL REFERENCES mental_health_providers(id),
  content TEXT NOT NULL,
  encrypted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Session recordings metadata
CREATE TABLE session_recordings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES telehealth_sessions(id) ON DELETE CASCADE,
  recording_url TEXT NOT NULL,
  duration_seconds INTEGER,
  file_size_bytes BIGINT,
  storage_location TEXT,
  
  -- Consent verification
  consent_verified BOOLEAN DEFAULT FALSE,
  consent_timestamp TIMESTAMPTZ,
  
  -- Retention policy
  expires_at TIMESTAMPTZ, -- HIPAA requires specific retention periods
  deleted_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================
-- TELEHEALTH INDEXES
-- ================================================

CREATE INDEX idx_telehealth_sessions_appointment ON telehealth_sessions(appointment_id);
CREATE INDEX idx_telehealth_sessions_provider ON telehealth_sessions(provider_id);
CREATE INDEX idx_telehealth_sessions_client ON telehealth_sessions(client_id);
CREATE INDEX idx_telehealth_sessions_status ON telehealth_sessions(status);
CREATE INDEX idx_telehealth_sessions_scheduled ON telehealth_sessions(scheduled_start_time);

CREATE INDEX idx_session_notes_session ON session_notes(session_id);
CREATE INDEX idx_session_notes_provider ON session_notes(provider_id);

CREATE INDEX idx_session_recordings_session ON session_recordings(session_id);
CREATE INDEX idx_session_recordings_expires ON session_recordings(expires_at) WHERE deleted_at IS NULL;

-- ================================================
-- TELEHEALTH RLS POLICIES
-- ================================================

-- Telehealth sessions
ALTER TABLE telehealth_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Providers can view their sessions" ON telehealth_sessions
  FOR SELECT USING (
    provider_id IN (
      SELECT id FROM mental_health_providers WHERE created_by = auth.uid()
    )
  );

CREATE POLICY "Clients can view their sessions" ON telehealth_sessions
  FOR SELECT USING (auth.uid() = client_id);

CREATE POLICY "Providers can create sessions" ON telehealth_sessions
  FOR INSERT WITH CHECK (
    provider_id IN (
      SELECT id FROM mental_health_providers WHERE created_by = auth.uid()
    )
  );

CREATE POLICY "Providers can update their sessions" ON telehealth_sessions
  FOR UPDATE USING (
    provider_id IN (
      SELECT id FROM mental_health_providers WHERE created_by = auth.uid()
    )
  );

-- Session notes (provider-only access)
ALTER TABLE session_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Providers can manage their session notes" ON session_notes
  FOR ALL USING (
    provider_id IN (
      SELECT id FROM mental_health_providers WHERE created_by = auth.uid()
    )
  );

-- Session recordings
ALTER TABLE session_recordings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Session participants can view recordings" ON session_recordings
  FOR SELECT USING (
    session_id IN (
      SELECT id FROM telehealth_sessions 
      WHERE provider_id IN (
        SELECT id FROM mental_health_providers WHERE created_by = auth.uid()
      )
      OR client_id = auth.uid()
    )
  );

-- ================================================
-- TELEHEALTH FUNCTIONS
-- ================================================

-- Update session updated_at timestamp
CREATE OR REPLACE FUNCTION update_session_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_session_timestamp
  BEFORE UPDATE ON telehealth_sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_session_timestamp();

-- Function to check if recording consent is complete
CREATE OR REPLACE FUNCTION check_recording_consent(session_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  consent JSONB;
  recording_enabled BOOLEAN;
BEGIN
  SELECT recording_consent, recording_enabled INTO consent, recording_enabled
  FROM telehealth_sessions
  WHERE id = session_id;
  
  IF NOT recording_enabled THEN
    RETURN TRUE; -- No consent needed if recording disabled
  END IF;
  
  -- Both provider and client must consent
  RETURN (consent->>'provider')::BOOLEAN AND (consent->>'client')::BOOLEAN;
END;
$$ LANGUAGE plpgsql;

-- ================================================
-- ANALYTICS & MONITORING
-- ================================================

-- Analytics events table
CREATE TABLE analytics_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_type VARCHAR(50) NOT NULL CHECK (event_type IN (
    'search_performed', 'provider_viewed', 'booking_created', 'booking_cancelled',
    'crisis_detected', 'crisis_resource_accessed', 'recommendation_clicked',
    'community_post_created', 'support_group_joined', 'telehealth_session_started',
    'telehealth_session_completed', 'page_view', 'user_signup', 'user_login'
  )),
  user_id UUID REFERENCES user_profiles(id),
  session_id VARCHAR(255),
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Performance logs table
CREATE TABLE performance_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  metric_type VARCHAR(20) NOT NULL CHECK (metric_type IN ('page_load', 'api_call', 'db_query', 'error')),
  endpoint VARCHAR(255),
  duration_ms INTEGER,
  error_message TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Crisis events table (for tracking crisis detections)
CREATE TABLE crisis_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES user_profiles(id),
  severity VARCHAR(20) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  detected_keywords TEXT[],
  confidence_score FLOAT,
  message_content TEXT,
  resources_provided JSONB,
  follow_up_required BOOLEAN DEFAULT FALSE,
  follow_up_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- System health checks table
CREATE TABLE system_health_checks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  service_name VARCHAR(50) NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('healthy', 'degraded', 'down')),
  response_time_ms INTEGER,
  error_message TEXT,
  checked_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================
-- ANALYTICS INDEXES
-- ================================================

CREATE INDEX idx_analytics_events_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_events_user ON analytics_events(user_id);
CREATE INDEX idx_analytics_events_created ON analytics_events(created_at DESC);
CREATE INDEX idx_analytics_events_session ON analytics_events(session_id);

CREATE INDEX idx_performance_logs_type ON performance_logs(metric_type);
CREATE INDEX idx_performance_logs_endpoint ON performance_logs(endpoint);
CREATE INDEX idx_performance_logs_created ON performance_logs(created_at DESC);

CREATE INDEX idx_crisis_events_user ON crisis_events(user_id);
CREATE INDEX idx_crisis_events_severity ON crisis_events(severity);
CREATE INDEX idx_crisis_events_created ON crisis_events(created_at DESC);
CREATE INDEX idx_crisis_events_follow_up ON crisis_events(follow_up_required) WHERE follow_up_required = TRUE;

CREATE INDEX idx_health_checks_service ON system_health_checks(service_name);
CREATE INDEX idx_health_checks_status ON system_health_checks(status);
CREATE INDEX idx_health_checks_checked ON system_health_checks(checked_at DESC);

-- ================================================
-- ANALYTICS RLS POLICIES
-- ================================================

-- Analytics events - admin only
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all analytics" ON analytics_events
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() 
      AND role = 'admin'
    )
  );

CREATE POLICY "System can insert analytics" ON analytics_events
  FOR INSERT WITH CHECK (true);

-- Performance logs - admin only
ALTER TABLE performance_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view performance logs" ON performance_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() 
      AND role = 'admin'
    )
  );

CREATE POLICY "System can insert performance logs" ON performance_logs
  FOR INSERT WITH CHECK (true);

-- Crisis events - providers and admins can view
ALTER TABLE crisis_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Providers and admins can view crisis events" ON crisis_events
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() 
      AND role IN ('admin', 'provider', 'moderator')
    )
  );

CREATE POLICY "System can insert crisis events" ON crisis_events
  FOR INSERT WITH CHECK (true);

-- System health checks - admin only
ALTER TABLE system_health_checks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view health checks" ON system_health_checks
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() 
      AND role = 'admin'
    )
  );

CREATE POLICY "System can insert health checks" ON system_health_checks
  FOR INSERT WITH CHECK (true);

-- ================================================
-- ANALYTICS FUNCTIONS
-- ================================================

-- Function to clean old analytics data (retention policy)
CREATE OR REPLACE FUNCTION cleanup_old_analytics()
RETURNS void AS $$
BEGIN
  -- Keep analytics for 90 days
  DELETE FROM analytics_events WHERE created_at < NOW() - INTERVAL '90 days';
  
  -- Keep performance logs for 30 days
  DELETE FROM performance_logs WHERE created_at < NOW() - INTERVAL '30 days';
  
  -- Keep health checks for 7 days
  DELETE FROM system_health_checks WHERE checked_at < NOW() - INTERVAL '7 days';
END;
$$ LANGUAGE plpgsql;

-- Function to get daily active users
CREATE OR REPLACE FUNCTION get_daily_active_users(target_date DATE)
RETURNS INTEGER AS $$
DECLARE
  user_count INTEGER;
BEGIN
  SELECT COUNT(DISTINCT user_id) INTO user_count
  FROM analytics_events
  WHERE DATE(created_at) = target_date
  AND user_id IS NOT NULL;
  
  RETURN COALESCE(user_count, 0);
END;
$$ LANGUAGE plpgsql;

-- Function to get conversion rate
CREATE OR REPLACE FUNCTION get_conversion_rate(
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ
)
RETURNS FLOAT AS $$
DECLARE
  search_count INTEGER;
  booking_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO search_count
  FROM analytics_events
  WHERE event_type = 'search_performed'
  AND created_at BETWEEN start_date AND end_date;
  
  SELECT COUNT(*) INTO booking_count
  FROM analytics_events
  WHERE event_type = 'booking_created'
  AND created_at BETWEEN start_date AND end_date;
  
  IF search_count = 0 THEN
    RETURN 0;
  END IF;
  
  RETURN (booking_count::FLOAT / search_count::FLOAT) * 100;
END;
$$ LANGUAGE plpgsql;

-- ================================================
-- SAMPLE DATA FOR TESTING
-- ================================================

-- This will be added via a separate seed file

-- ================================================
-- PERFORMANCE OPTIMIZATION
-- ================================================

-- Analyze tables for query planner
ANALYZE user_profiles;
ANALYZE mental_health_providers;
ANALYZE provider_reviews;
ANALYZE appointments;
