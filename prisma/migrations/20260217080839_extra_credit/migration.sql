-- CreateEnum
CREATE TYPE "extra_credit_type" AS ENUM ('crawl_pages', 'ai_credits');

-- CreateTable
CREATE TABLE "organization_extra_credits" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "crawlPages" INTEGER NOT NULL DEFAULT 0,
    "aiCredits" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organization_extra_credits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "extra_credit_purchase" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "type" "extra_credit_type" NOT NULL,
    "amount" INTEGER NOT NULL,
    "stripeSessionId" TEXT NOT NULL,
    "stripePaymentIntentId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'completed',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "extra_credit_purchase_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "organization_extra_credits_organizationId_key" ON "organization_extra_credits"("organizationId");

-- CreateIndex
CREATE INDEX "organization_extra_credits_organizationId_idx" ON "organization_extra_credits"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "extra_credit_purchase_stripeSessionId_key" ON "extra_credit_purchase"("stripeSessionId");

-- CreateIndex
CREATE INDEX "extra_credit_purchase_organizationId_idx" ON "extra_credit_purchase"("organizationId");

-- AddForeignKey
ALTER TABLE "organization_extra_credits" ADD CONSTRAINT "organization_extra_credits_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "extra_credit_purchase" ADD CONSTRAINT "extra_credit_purchase_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
