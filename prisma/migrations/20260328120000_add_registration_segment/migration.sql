-- CreateEnum
CREATE TYPE "RegistrationSegment" AS ENUM ('INJECTED_PARTS', 'CASTING');

-- AlterTable
ALTER TABLE "User" ADD COLUMN "registrationSegment" "RegistrationSegment";
