-- =====================================================
-- STORAGE BUCKETS AND POLICIES SETUP (ALL BUCKETS)
-- =====================================================

-- 1. Create Buckets
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('profiles', 'profiles', true),
  ('results', 'results', true),
  ('support', 'support', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 2. Open Access Storage Policies
DO $$
BEGIN
    DROP POLICY IF EXISTS "Public Read Access" ON storage.objects;
    DROP POLICY IF EXISTS "Authenticated Insert Access" ON storage.objects;
    DROP POLICY IF EXISTS "Authenticated Update Access" ON storage.objects;
    DROP POLICY IF EXISTS "Public Access Profiles" ON storage.objects;
    DROP POLICY IF EXISTS "Public Access Results" ON storage.objects;
    DROP POLICY IF EXISTS "Public Access Support" ON storage.objects;
    DROP POLICY IF EXISTS "Users can upload their own profile images" ON storage.objects;
    DROP POLICY IF EXISTS "Users can update their own profile images" ON storage.objects;

    CREATE POLICY "Public Read Access" ON storage.objects FOR SELECT USING (true);
    CREATE POLICY "Authenticated Insert Access" ON storage.objects FOR INSERT TO authenticated WITH CHECK (true);
    CREATE POLICY "Authenticated Update Access" ON storage.objects FOR UPDATE TO authenticated USING (true);
END $$;
