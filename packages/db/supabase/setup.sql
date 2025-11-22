-- Supabase Setup SQL
-- Run this after Prisma migrations to setup RLS and helper functions

-- ==================== ENABLE ROW LEVEL SECURITY ====================

ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Medication" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "MedicationLog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Prescription" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DailyNote" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Caregiver" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "MedicationBatch" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "InventoryTransaction" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "UsageLimit" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "UserStreak" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Achievement" ENABLE ROW LEVEL SECURITY;

-- ==================== HELPER FUNCTIONS ====================

-- Get current user ID from auth.uid()
CREATE OR REPLACE FUNCTION auth_user_id() RETURNS uuid AS $$
  SELECT auth.uid();
$$ LANGUAGE sql STABLE;

-- Check if user is caregiver for a patient
CREATE OR REPLACE FUNCTION is_caregiver_for(patient_user_id uuid) RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM "Caregiver"
    WHERE "patientId" = patient_user_id
    AND "caregiverId" = auth.uid()
    AND "accepted" = true
  );
$$ LANGUAGE sql STABLE;

-- ==================== ROW LEVEL SECURITY POLICIES ====================

-- User: Users can only see and edit their own profile
CREATE POLICY "Users can view own profile"
  ON "User" FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON "User" FOR UPDATE
  USING (id = auth.uid());

-- Medication: Users see their own + patients they care for
CREATE POLICY "Users can view own medications"
  ON "Medication" FOR SELECT
  USING ("userId" = auth.uid() OR is_caregiver_for("userId"));

CREATE POLICY "Users can insert own medications"
  ON "Medication" FOR INSERT
  WITH CHECK ("userId" = auth.uid());

CREATE POLICY "Users can update own medications or as caregiver"
  ON "Medication" FOR UPDATE
  USING ("userId" = auth.uid() OR is_caregiver_for("userId"));

CREATE POLICY "Users can delete own medications"
  ON "Medication" FOR DELETE
  USING ("userId" = auth.uid());

-- MedicationLog: Same as Medication
CREATE POLICY "Users can view own medication logs"
  ON "MedicationLog" FOR SELECT
  USING ("userId" = auth.uid() OR is_caregiver_for("userId"));

CREATE POLICY "Users can insert own medication logs"
  ON "MedicationLog" FOR INSERT
  WITH CHECK ("userId" = auth.uid() OR is_caregiver_for("userId"));

CREATE POLICY "Users can update own medication logs"
  ON "MedicationLog" FOR UPDATE
  USING ("userId" = auth.uid() OR is_caregiver_for("userId"));

CREATE POLICY "Users can delete own medication logs"
  ON "MedicationLog" FOR DELETE
  USING ("userId" = auth.uid());

-- Prescription: Users see their own only
CREATE POLICY "Users can view own prescriptions"
  ON "Prescription" FOR SELECT
  USING ("userId" = auth.uid());

CREATE POLICY "Users can insert own prescriptions"
  ON "Prescription" FOR INSERT
  WITH CHECK ("userId" = auth.uid());

CREATE POLICY "Users can update own prescriptions"
  ON "Prescription" FOR UPDATE
  USING ("userId" = auth.uid());

CREATE POLICY "Users can delete own prescriptions"
  ON "Prescription" FOR DELETE
  USING ("userId" = auth.uid());

-- DailyNote: Users see their own only
CREATE POLICY "Users can view own daily notes"
  ON "DailyNote" FOR SELECT
  USING ("userId" = auth.uid());

CREATE POLICY "Users can insert own daily notes"
  ON "DailyNote" FOR INSERT
  WITH CHECK ("userId" = auth.uid());

CREATE POLICY "Users can update own daily notes"
  ON "DailyNote" FOR UPDATE
  USING ("userId" = auth.uid());

CREATE POLICY "Users can delete own daily notes"
  ON "DailyNote" FOR DELETE
  USING ("userId" = auth.uid());

-- Caregiver: View if you're patient or caregiver
CREATE POLICY "Users can view caregiver relationships"
  ON "Caregiver" FOR SELECT
  USING ("patientId" = auth.uid() OR "caregiverId" = auth.uid());

CREATE POLICY "Patients can create caregiver invites"
  ON "Caregiver" FOR INSERT
  WITH CHECK ("patientId" = auth.uid());

CREATE POLICY "Caregivers can accept invites"
  ON "Caregiver" FOR UPDATE
  USING ("caregiverId" = auth.uid());

CREATE POLICY "Patients can delete caregiver relationships"
  ON "Caregiver" FOR DELETE
  USING ("patientId" = auth.uid());

-- MedicationBatch: Follow medication ownership
CREATE POLICY "Users can view own medication batches"
  ON "MedicationBatch" FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM "Medication"
      WHERE "Medication".id = "MedicationBatch"."medicationId"
      AND ("Medication"."userId" = auth.uid() OR is_caregiver_for("Medication"."userId"))
    )
  );

CREATE POLICY "Users can insert own medication batches"
  ON "MedicationBatch" FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM "Medication"
      WHERE "Medication".id = "MedicationBatch"."medicationId"
      AND "Medication"."userId" = auth.uid()
    )
  );

CREATE POLICY "Users can update own medication batches"
  ON "MedicationBatch" FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM "Medication"
      WHERE "Medication".id = "MedicationBatch"."medicationId"
      AND "Medication"."userId" = auth.uid()
    )
  );

CREATE POLICY "Users can delete own medication batches"
  ON "MedicationBatch" FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM "Medication"
      WHERE "Medication".id = "MedicationBatch"."medicationId"
      AND "Medication"."userId" = auth.uid()
    )
  );

-- InventoryTransaction: Follow medication ownership (read-only for users)
CREATE POLICY "Users can view own inventory transactions"
  ON "InventoryTransaction" FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM "Medication"
      WHERE "Medication".id = "InventoryTransaction"."medicationId"
      AND ("Medication"."userId" = auth.uid() OR is_caregiver_for("Medication"."userId"))
    )
  );

-- System creates inventory transactions
CREATE POLICY "System can insert inventory transactions"
  ON "InventoryTransaction" FOR INSERT
  WITH CHECK (true);

-- UsageLimit: Users can view their own
CREATE POLICY "Users can view own usage limits"
  ON "UsageLimit" FOR SELECT
  USING ("userId" = auth.uid());

-- UserStreak: Users can view their own
CREATE POLICY "Users can view own streak"
  ON "UserStreak" FOR SELECT
  USING ("userId" = auth.uid());

-- Achievement: Users can view their own
CREATE POLICY "Users can view own achievements"
  ON "Achievement" FOR SELECT
  USING ("userId" = auth.uid());

-- ==================== TRIGGERS ====================

-- Auto-create User record on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public."User" (id, email, name, "createdAt", "updatedAt")
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    now(),
    now()
  );

  -- Create usage limit record
  INSERT INTO public."UsageLimit" (id, "userId", "updatedAt")
  VALUES (gen_random_uuid(), new.id, now());

  -- Create streak record
  INSERT INTO public."UserStreak" (id, "userId", "createdAt", "updatedAt")
  VALUES (gen_random_uuid(), new.id, now(), now());

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Auto-update updatedAt timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW."updatedAt" = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updatedAt
CREATE TRIGGER update_user_updated_at BEFORE UPDATE ON "User"
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_medication_updated_at BEFORE UPDATE ON "Medication"
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_daily_note_updated_at BEFORE UPDATE ON "DailyNote"
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_usage_limit_updated_at BEFORE UPDATE ON "UsageLimit"
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_streak_updated_at BEFORE UPDATE ON "UserStreak"
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_medication_batch_updated_at BEFORE UPDATE ON "MedicationBatch"
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ==================== INDEXES FOR PERFORMANCE ====================

-- User email lookup (for auth)
CREATE INDEX IF NOT EXISTS idx_user_email ON "User"(email);

-- Medication queries
CREATE INDEX IF NOT EXISTS idx_medication_user_active ON "Medication"("userId", active);

-- Medication log queries
CREATE INDEX IF NOT EXISTS idx_medication_log_user_scheduled ON "MedicationLog"("userId", "scheduledTime" DESC);
CREATE INDEX IF NOT EXISTS idx_medication_log_medication_status ON "MedicationLog"("medicationId", status);

-- Caregiver lookups
CREATE INDEX IF NOT EXISTS idx_caregiver_patient ON "Caregiver"("patientId");
CREATE INDEX IF NOT EXISTS idx_caregiver_caregiver ON "Caregiver"("caregiverId");

-- Batch expiration lookups
CREATE INDEX IF NOT EXISTS idx_medication_batch_expiration ON "MedicationBatch"("expirationDate", active);

-- ==================== STORAGE BUCKETS ====================

-- Create storage buckets for images
INSERT INTO storage.buckets (id, name, public)
VALUES ('prescriptions', 'prescriptions', false),
       ('profile-photos', 'profile-photos', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for prescriptions
CREATE POLICY "Users can upload own prescriptions"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'prescriptions' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view own prescriptions"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'prescriptions' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete own prescriptions"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'prescriptions' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Storage policies for profile photos
CREATE POLICY "Users can upload own profile photo"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'profile-photos' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Anyone can view profile photos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'profile-photos');

CREATE POLICY "Users can update own profile photo"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'profile-photos' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete own profile photo"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'profile-photos' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );
