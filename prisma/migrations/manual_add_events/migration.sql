-- CreateTable
CREATE TABLE "Event" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "location" TEXT,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "isArchived" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "User" ADD COLUMN "eventId" TEXT;

-- AlterTable
ALTER TABLE "VendorOffering" ADD COLUMN "eventId" TEXT;

-- AlterTable
ALTER TABLE "Response" ADD COLUMN "eventId" TEXT;

-- AlterTable
ALTER TABLE "Appointment" ADD COLUMN "eventId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Event_slug_key" ON "Event"("slug");

-- CreateIndex
CREATE INDEX "Event_isActive_idx" ON "Event"("isActive");

-- CreateIndex
CREATE INDEX "Event_isArchived_idx" ON "Event"("isArchived");

-- CreateIndex
CREATE INDEX "User_eventId_role_idx" ON "User"("eventId", "role");

-- CreateIndex
CREATE INDEX "VendorOffering_eventId_catalogTag_idx" ON "VendorOffering"("eventId", "catalogTag");

-- CreateIndex
CREATE INDEX "Response_eventId_idx" ON "Response"("eventId");

-- CreateIndex
CREATE INDEX "Appointment_eventId_idx" ON "Appointment"("eventId");

-- Note: Foreign keys and unique constraints will be added after data migration

