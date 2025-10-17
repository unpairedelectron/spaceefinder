-- ================================================
-- AUTO-CREATE USER PROFILE TRIGGER
-- Run this in Supabase SQL Editor
-- ================================================

-- Function to automatically create user profile when auth user is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, display_name, created_at, updated_at)
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_user_meta_data->>'display_name',
      NEW.raw_user_meta_data->>'full_name', 
      NEW.raw_user_meta_data->>'name',
      split_part(NEW.email, '@', 1)
    ),
    NOW(),
    NOW()
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create trigger to call function when new user is created
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ================================================
-- ENABLE EMAIL CONFIRMATION (OPTIONAL)
-- ================================================
-- By default, Supabase requires email confirmation for new signups.
-- If you want to disable this for development, run:
-- UPDATE auth.config SET enable_signup = true WHERE id = 1;
-- 
-- For production, keep email confirmation enabled for security.

COMMENT ON FUNCTION public.handle_new_user() IS 'Automatically creates a user profile when a new auth user is created';
