-- GetPortfolio Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  slug VARCHAR(255) UNIQUE NOT NULL,
  raw_json JSONB NOT NULL,
  theme_id VARCHAR(50) DEFAULT 'modern-dark',  -- Options: modern-dark, minimalist, glassmorphism
  is_published BOOLEAN DEFAULT true,
  storage_path VARCHAR(500),  -- Path to uploaded PDF in Supabase Storage
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_slug ON profiles(slug);
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_is_published ON profiles(is_published);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (for re-running the script)
DROP POLICY IF EXISTS "Users can view own profiles" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profiles" ON profiles;
DROP POLICY IF EXISTS "Users can update own profiles" ON profiles;
DROP POLICY IF EXISTS "Users can delete own profiles" ON profiles;
DROP POLICY IF EXISTS "Anyone can view published profiles" ON profiles;
DROP POLICY IF EXISTS "Anonymous can insert profiles" ON profiles;

-- RLS Policy: Anyone can view published profiles
CREATE POLICY "Anyone can view published profiles" ON profiles
  FOR SELECT
  USING (is_published = true);

-- RLS Policy: Users can view their own profiles (even unpublished)
CREATE POLICY "Users can view own profiles" ON profiles
  FOR SELECT
  USING (auth.uid() = user_id);

-- RLS Policy: Authenticated users can insert their own profiles
CREATE POLICY "Users can insert own profiles" ON profiles
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- RLS Policy: Anonymous users can insert profiles (for demo/guest mode)
CREATE POLICY "Anonymous can insert profiles" ON profiles
  FOR INSERT
  WITH CHECK (user_id IS NULL);

-- RLS Policy: Users can update their own profiles
CREATE POLICY "Users can update own profiles" ON profiles
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policy: Users can delete their own profiles
CREATE POLICY "Users can delete own profiles" ON profiles
  FOR DELETE
  USING (auth.uid() = user_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- VIEWS TABLE (for tracking portfolio views)
-- =====================================================

-- Create views table
CREATE TABLE IF NOT EXISTS views (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  viewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster lookups by profile_id
CREATE INDEX IF NOT EXISTS idx_views_profile_id ON views(profile_id);
CREATE INDEX IF NOT EXISTS idx_views_viewed_at ON views(viewed_at);

-- Enable Row Level Security
ALTER TABLE views ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (for re-running the script)
DROP POLICY IF EXISTS "Anyone can insert views" ON views;
DROP POLICY IF EXISTS "Profile owners can view their views" ON views;

-- RLS Policy: Anyone can insert views (to track anonymous visitors)
CREATE POLICY "Anyone can insert views" ON views
  FOR INSERT
  WITH CHECK (true);

-- RLS Policy: Profile owners can view their own profile's views
CREATE POLICY "Profile owners can view their views" ON views
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = views.profile_id 
      AND profiles.user_id = auth.uid()
    )
  );

-- =====================================================
-- SUBSCRIPTIONS TABLE (for Stripe integration)
-- =====================================================

-- Create subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  stripe_customer_id VARCHAR(255),
  stripe_subscription_id VARCHAR(255),
  tier VARCHAR(50) DEFAULT 'free' NOT NULL, -- 'free' or 'pro'
  status VARCHAR(50) DEFAULT 'active' NOT NULL, -- 'active', 'canceled', 'past_due', 'inactive'
  current_period_start TIMESTAMP WITH TIME ZONE,
  current_period_end TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_customer_id ON subscriptions(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_subscription_id ON subscriptions(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);

-- Enable Row Level Security
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (for re-running the script)
DROP POLICY IF EXISTS "Users can view own subscription" ON subscriptions;
DROP POLICY IF EXISTS "Service role can manage subscriptions" ON subscriptions;

-- RLS Policy: Users can view their own subscription
CREATE POLICY "Users can view own subscription" ON subscriptions
  FOR SELECT
  USING (auth.uid() = user_id);

-- Note: Subscription upserts are done via service role key in webhooks
-- so no INSERT/UPDATE policies needed for regular users

-- Create trigger for updated_at on subscriptions
DROP TRIGGER IF EXISTS update_subscriptions_updated_at ON subscriptions;
CREATE TRIGGER update_subscriptions_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- STORAGE BUCKET SETUP (Manual Steps in Supabase Dashboard)
-- =====================================================
-- 1. Go to Storage in your Supabase Dashboard
-- 2. Create a new bucket named: resumes
-- 3. Set bucket to PRIVATE (not public)
-- 4. Set file size limit to: 10MB
-- 5. Set allowed MIME types to: application/pdf
--
-- Storage RLS Policies (create in Dashboard > Storage > Policies):
--
-- Policy: "Users can upload their resumes"
-- - Allowed operation: INSERT
-- - Target roles: authenticated
-- - Policy definition: (bucket_id = 'resumes' AND auth.uid()::text = (storage.foldername(name))[1])
--
-- Policy: "Users can view their own resumes"
-- - Allowed operation: SELECT  
-- - Target roles: authenticated
-- - Policy definition: (bucket_id = 'resumes' AND auth.uid()::text = (storage.foldername(name))[1])
--
-- Policy: "Users can delete their own resumes"
-- - Allowed operation: DELETE
-- - Target roles: authenticated
-- - Policy definition: (bucket_id = 'resumes' AND auth.uid()::text = (storage.foldername(name))[1])

-- =====================================================
-- SAMPLE DATA STRUCTURE (for reference)
-- =====================================================
-- The raw_json column should contain data in this format:
-- {
--   "full_name": "John Doe",
--   "headline": "Senior Full Stack Developer",
--   "bio": "Passionate developer with 5+ years of experience...",
--   "contact": {
--     "email": "john@example.com",
--     "linkedin": "https://linkedin.com/in/johndoe",
--     "github": "https://github.com/johndoe"
--   },
--   "experience": [
--     {
--       "company": "Tech Corp",
--       "role": "Senior Developer",
--       "duration": "Jan 2020 - Present",
--       "bullets": ["Led team of 5 developers", "Built microservices architecture"]
--     }
--   ],
--   "skills": {
--     "languages": ["JavaScript", "TypeScript", "Python"],
--     "tools": ["React", "Node.js", "Docker", "AWS"]
--   },
--   "projects": [
--     {
--       "name": "Portfolio Generator",
--       "description": "AI-powered resume to portfolio converter",
--       "link": "https://github.com/johndoe/portfolio-gen"
--     }
--   ]
-- }
