-- AlterTable User: Add subscription fields
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "subscriptionStatus" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "subscriptionExpiresAt" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "subscriptionProductId" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "revenueCatUserId" TEXT;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "User_plan_idx" ON "User"("plan");
