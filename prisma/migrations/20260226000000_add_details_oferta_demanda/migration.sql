-- AlterTable
ALTER TABLE "CompanyProfile" ADD COLUMN IF NOT EXISTS "details" TEXT;

-- AlterTable
ALTER TABLE "Response" ADD COLUMN IF NOT EXISTS "details" TEXT;
