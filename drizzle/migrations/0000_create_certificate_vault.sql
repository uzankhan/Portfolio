CREATE OR REPLACE FUNCTION public.is_certificate_manager()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT lower(COALESCE((SELECT auth.jwt() ->> 'email'), '')) = 'uzankhan17@gmail.com'
$$;
REVOKE ALL ON FUNCTION public.is_certificate_manager() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_certificate_manager() TO authenticated, service_role;

CREATE TABLE public.certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  issuer text NOT NULL,
  category text NOT NULL CHECK (category IN (
    'Cyber Security',
    'Cloud & Data Engineering',
    'Artificial Intelligence & Machine Learning',
    'Microsoft & Cloud Certifications',
    'Professional Courses',
    'Other Achievements'
  )),
  issue_date date,
  credential_id text,
  verification_url text CHECK (verification_url IS NULL OR verification_url ~ '^https?://'),
  description text,
  file_path text,
  file_type text CHECK (file_type IS NULL OR file_type IN ('image/png', 'image/jpeg', 'image/webp', 'application/pdf')),
  is_published boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.certificates TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.certificates TO authenticated;
GRANT ALL ON public.certificates TO service_role;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
CREATE INDEX certificates_published_order_idx ON public.certificates (sort_order, created_at DESC) WHERE is_published = true;
CREATE POLICY "Anyone can read published certificates" ON public.certificates
  FOR SELECT TO anon USING (is_published = true);
CREATE POLICY "Owner can read all certificates" ON public.certificates
  FOR SELECT TO authenticated USING ((SELECT public.is_certificate_manager()));
CREATE POLICY "Owner can add certificates" ON public.certificates
  FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_certificate_manager()));
CREATE POLICY "Owner can edit certificates" ON public.certificates
  FOR UPDATE TO authenticated USING ((SELECT public.is_certificate_manager()))
  WITH CHECK ((SELECT public.is_certificate_manager()));
CREATE POLICY "Owner can delete certificates" ON public.certificates
  FOR DELETE TO authenticated USING ((SELECT public.is_certificate_manager()));

CREATE POLICY "Visitors can read published certificate files" ON storage.objects
  FOR SELECT TO anon USING (
    bucket_id = 'certificate-vault'
    AND EXISTS (
      SELECT 1 FROM public.certificates c
      WHERE c.file_path = name AND c.is_published = true
    )
  );
CREATE POLICY "Signed-in visitors can read published or owned certificate files" ON storage.objects
  FOR SELECT TO authenticated USING (
    bucket_id = 'certificate-vault'
    AND (
      EXISTS (
        SELECT 1 FROM public.certificates c
        WHERE c.file_path = name AND c.is_published = true
      )
      OR (SELECT public.is_certificate_manager())
    )
  );
CREATE POLICY "Owner can upload certificate files" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (
    bucket_id = 'certificate-vault' AND (SELECT public.is_certificate_manager())
  );
CREATE POLICY "Owner can update certificate files" ON storage.objects
  FOR UPDATE TO authenticated USING (
    bucket_id = 'certificate-vault' AND (SELECT public.is_certificate_manager())
  ) WITH CHECK (
    bucket_id = 'certificate-vault' AND (SELECT public.is_certificate_manager())
  );
CREATE POLICY "Owner can delete certificate files" ON storage.objects
  FOR DELETE TO authenticated USING (
    bucket_id = 'certificate-vault' AND (SELECT public.is_certificate_manager())
  );

INSERT INTO public.certificates (name, issuer, category, description, sort_order) VALUES
  ('LLM Security Professional', 'Red Teamers', 'Cyber Security', NULL, 10),
  ('Ethical Hacking', 'Cisco', 'Cyber Security', NULL, 20),
  ('Ethical Hacking', 'Bano Qabil', 'Cyber Security', NULL, 30),
  ('Cyber Security Fundamentals', 'Bano Qabil', 'Cyber Security', NULL, 40),
  ('Cyber Security certificates (2)', 'CCP', 'Cyber Security', 'The public README lists two certificates without individual titles.', 50),
  ('Cyber Security course digital badge', 'Harvard University', 'Cyber Security', NULL, 60),
  ('SnowPro Core', 'Snowflake', 'Cloud & Data Engineering', NULL, 70),
  ('Additional Snowflake badges (multiple)', 'Snowflake', 'Cloud & Data Engineering', 'The public README does not name these badges individually.', 80),
  ('Cloud Data Engineering', 'SMIT', 'Cloud & Data Engineering', NULL, 90),
  ('Fabric DP-700', 'Microsoft', 'Microsoft & Cloud Certifications', NULL, 100),
  ('MLOps Digital Badge', 'Google', 'Artificial Intelligence & Machine Learning', NULL, 110),
  ('Claude 101', 'Anthropic', 'Professional Courses', NULL, 120),
  ('Claude Code 101', 'Anthropic', 'Professional Courses', NULL, 130),
  ('Claude Platform 101', 'Anthropic', 'Professional Courses', NULL, 140),
  ('Introduction to Claude Cowork', 'Anthropic', 'Professional Courses', NULL, 150),
  ('Claude Code in Action', 'Anthropic', 'Professional Courses', NULL, 160),
  ('AI Fluency: Framework & Foundations', 'Anthropic', 'Professional Courses', NULL, 170),
  ('Building with the Claude API', 'Anthropic', 'Professional Courses', NULL, 180),
  ('Introduction to Model Context Protocol', 'Anthropic', 'Professional Courses', NULL, 190),
  ('AI Fluency for educators', 'Anthropic', 'Professional Courses', NULL, 200),
  ('AI Fluency for students', 'Anthropic', 'Professional Courses', NULL, 210),
  ('Model Context Protocol: Advanced Topics', 'Anthropic', 'Professional Courses', NULL, 220),
  ('Claude with Amazon Bedrock', 'Anthropic', 'Professional Courses', NULL, 230),
  ('Claude on Google Cloud', 'Anthropic', 'Professional Courses', NULL, 240),
  ('Teaching AI Fluency', 'Anthropic', 'Professional Courses', NULL, 250),
  ('AI Fluency for nonprofits', 'Anthropic', 'Professional Courses', NULL, 260),
  ('Introduction to agent skills', 'Anthropic', 'Professional Courses', NULL, 270),
  ('Introduction to subagents', 'Anthropic', 'Professional Courses', NULL, 280),
  ('AI Capabilities and Limitations', 'Anthropic', 'Professional Courses', NULL, 290),
  ('AI Fluency for Small Businesses', 'Anthropic', 'Professional Courses', NULL, 300),
  ('AI Fluency for Builders', 'Anthropic', 'Professional Courses', NULL, 310),
  ('AI Fluency for pK-12 Educators', 'Anthropic', 'Professional Courses', NULL, 320),
  ('AI Fluency for Creative Work', 'Anthropic', 'Professional Courses', NULL, 330),
  ('Deploying Claude Enterprise with Confidence: The five decisions that shape your rollout', 'Anthropic', 'Professional Courses', NULL, 340);