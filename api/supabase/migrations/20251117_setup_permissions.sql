-- Set up Row Level Security (RLS) and permissions for PerkyCard tables
-- This ensures proper access control for the application

-- Users table permissions
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read their own data
CREATE POLICY "Users can view own profile" ON "users"
  FOR SELECT USING (
    auth.uid()::text = "id"
  );

-- Allow users to update their own profile
CREATE POLICY "Users can update own profile" ON "users"
  FOR UPDATE USING (
    auth.uid()::text = "id"
  );

-- Cards table permissions
ALTER TABLE "cards" ENABLE ROW LEVEL SECURITY;

-- Allow merchants to manage their own cards
CREATE POLICY "Merchants can manage own cards" ON "cards"
  FOR ALL USING (
    auth.uid()::text = "merchantId"
  );

-- Allow public read access to active public cards (for QR scanning)
CREATE POLICY "Public can view active public cards" ON "cards"
  FOR SELECT USING (
    "isActive" = true AND "isPublic" = true
  );

-- Customers table permissions
ALTER TABLE "customers" ENABLE ROW LEVEL SECURITY;

-- Allow merchants to manage their own customers
CREATE POLICY "Merchants can manage own customers" ON "customers"
  FOR ALL USING (
    auth.uid()::text = "merchantId"
  );

-- Stamps table permissions
ALTER TABLE "stamps" ENABLE ROW LEVEL SECURITY;

-- Allow merchants to manage stamps for their customers
CREATE POLICY "Merchants can manage own stamps" ON "stamps"
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM "customers" 
      WHERE "customers"."id" = stamps."customerId" 
      AND "customers"."merchantId" = auth.uid()::text
    )
  );

-- Allow customers to view their own stamps (through card relationship)
CREATE POLICY "Customers can view own stamps" ON "stamps"
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM "customers" 
      WHERE "customers"."id" = stamps."customerId" 
      AND (
        "customers"."email" = auth.email() 
        OR "customers"."phone" = auth.jwt() ->> 'phone'
      )
    )
  );

-- Analytics table permissions
ALTER TABLE "analytics" ENABLE ROW LEVEL SECURITY;

-- Allow merchants to view their own analytics
CREATE POLICY "Merchants can view own analytics" ON "analytics"
  FOR SELECT USING (
    auth.uid()::text = "merchantId"
  );

-- Grant permissions to service role (for backend access)
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- Grant permissions to anon role for public endpoints
GRANT SELECT ON "cards" TO anon;
GRANT SELECT ON "stamps" TO anon;

-- Grant permissions to authenticated users
GRANT SELECT ON "users" TO authenticated;
GRANT UPDATE ON "users" TO authenticated;
GRANT SELECT ON "cards" TO authenticated;
GRANT SELECT ON "customers" TO authenticated;
GRANT SELECT ON "stamps" TO authenticated;
GRANT SELECT ON "analytics" TO authenticated;