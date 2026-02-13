-- CreateTable
CREATE TABLE "site" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "site_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit" (
    "id" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "score" INTEGER,
    "scoreBreakdown" JSONB,
    "pagesScanned" INTEGER NOT NULL DEFAULT 0,
    "pageLimit" INTEGER NOT NULL DEFAULT 50,
    "errorMessage" TEXT,
    "inngestEventId" TEXT,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "audit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_page" (
    "id" TEXT NOT NULL,
    "auditId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "statusCode" INTEGER,
    "title" TEXT,
    "metaDescription" TEXT,
    "h1" TEXT,
    "canonical" TEXT,
    "wordCount" INTEGER NOT NULL DEFAULT 0,
    "loadTimeMs" INTEGER,
    "isIndexable" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_page_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_issue" (
    "id" TEXT NOT NULL,
    "auditId" TEXT NOT NULL,
    "auditPageId" TEXT,
    "type" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "details" JSONB,
    "suggestion" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_issue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_suggestion" (
    "id" TEXT NOT NULL,
    "auditPageId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "originalValue" TEXT,
    "suggestedValue" TEXT NOT NULL,
    "reasoning" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "content_suggestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "niche_analysis" (
    "id" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "niche" TEXT,
    "subNiches" JSONB,
    "confidence" DOUBLE PRECISION,
    "keywords" JSONB,
    "topics" JSONB,
    "competitors" JSONB,
    "summary" TEXT,
    "inngestEventId" TEXT,
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "niche_analysis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "generated_content" (
    "id" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "title" TEXT,
    "slug" TEXT,
    "metaDescription" TEXT,
    "content" TEXT,
    "targetKeyword" TEXT,
    "wordCount" INTEGER,
    "inngestEventId" TEXT,
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "generated_content_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "site_organizationId_idx" ON "site"("organizationId");

-- CreateIndex
CREATE INDEX "audit_siteId_idx" ON "audit"("siteId");

-- CreateIndex
CREATE INDEX "audit_page_auditId_idx" ON "audit_page"("auditId");

-- CreateIndex
CREATE INDEX "audit_issue_auditId_idx" ON "audit_issue"("auditId");

-- CreateIndex
CREATE INDEX "audit_issue_auditPageId_idx" ON "audit_issue"("auditPageId");

-- CreateIndex
CREATE INDEX "content_suggestion_auditPageId_idx" ON "content_suggestion"("auditPageId");

-- CreateIndex
CREATE INDEX "niche_analysis_siteId_idx" ON "niche_analysis"("siteId");

-- CreateIndex
CREATE INDEX "generated_content_siteId_idx" ON "generated_content"("siteId");

-- AddForeignKey
ALTER TABLE "site" ADD CONSTRAINT "site_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit" ADD CONSTRAINT "audit_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "site"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_page" ADD CONSTRAINT "audit_page_auditId_fkey" FOREIGN KEY ("auditId") REFERENCES "audit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_issue" ADD CONSTRAINT "audit_issue_auditId_fkey" FOREIGN KEY ("auditId") REFERENCES "audit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_issue" ADD CONSTRAINT "audit_issue_auditPageId_fkey" FOREIGN KEY ("auditPageId") REFERENCES "audit_page"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_suggestion" ADD CONSTRAINT "content_suggestion_auditPageId_fkey" FOREIGN KEY ("auditPageId") REFERENCES "audit_page"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "niche_analysis" ADD CONSTRAINT "niche_analysis_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "site"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "generated_content" ADD CONSTRAINT "generated_content_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "site"("id") ON DELETE CASCADE ON UPDATE CASCADE;
