import type { Job } from "bullmq";
import { prisma } from "@/lib/prisma";
import { crawlSite } from "@/lib/seo/crawler";
import { analyzeSite } from "@/lib/seo/analyzer";
import { calculateScore } from "@/lib/seo/scorer";
import { logger } from "@/lib/logger";
import { queues } from "@/lib/jobs/client";

type CrawlSiteData = {
  auditId: string;
  siteUrl: string;
  pageLimit: number;
};

export async function processCrawlSite(job: Job<CrawlSiteData>) {
  const { auditId, siteUrl, pageLimit } = job.data;

  try {
    // Mark as crawling
    await prisma.audit.update({
      where: { id: auditId },
      data: { status: "crawling", startedAt: new Date() },
    });

    // Crawl pages
    logger.debug(`Starting crawl for audit ${auditId}: ${siteUrl}`);
    const crawlResult = await crawlSite({ baseUrl: siteUrl, pageLimit });

    // Store audit pages
    await prisma.audit.update({
      where: { id: auditId },
      data: { pagesScanned: crawlResult.pages.length },
    });

    await prisma.auditPage.createMany({
      data: crawlResult.pages.map((page) => ({
        auditId,
        url: page.url,
        statusCode: page.statusCode,
        title: page.title,
        metaDescription: page.metaDescription,
        h1: page.h1,
        canonical: page.canonical,
        wordCount: page.wordCount,
        loadTimeMs: page.loadTimeMs,
        pageSizeBytes: page.pageSizeBytes,
        isIndexable: page.isIndexable,
      })),
    });

    // Mark as analyzing
    await prisma.audit.update({
      where: { id: auditId },
      data: { status: "analyzing" },
    });

    // Analyze issues
    const issues = await analyzeSite(crawlResult);

    // Store issues
    const auditPages = await prisma.auditPage.findMany({
      where: { auditId },
      select: { id: true, url: true },
    });
    const pageIdByUrl = new Map(auditPages.map((p) => [p.url, p.id]));

    await prisma.auditIssue.createMany({
      data: issues.map((issue) => ({
        auditId,
        auditPageId: issue.pageUrl
          ? (pageIdByUrl.get(issue.pageUrl) ?? null)
          : null,
        type: issue.type,
        severity: issue.severity,
        category: issue.category,
        message: issue.message,
        details: issue.details as Record<string, string> | undefined,
        suggestion: issue.suggestion,
      })),
    });

    // Calculate score and mark completed
    const scoreResult = calculateScore(issues);

    await prisma.audit.update({
      where: { id: auditId },
      data: {
        status: "completed",
        score: scoreResult.total,
        scoreBreakdown: scoreResult.breakdown,
        completedAt: new Date(),
      },
    });

    // Queue AI suggestions generation
    await queues.aiSuggestions.add("generateSuggestions", { auditId });

    return { auditId, score: scoreResult.total };
  } catch (error) {
    logger.error(`Crawl job failed for audit ${auditId}:`, error);
    await prisma.audit.update({
      where: { id: auditId },
      data: { status: "failed" },
    });
    throw error;
  }
}
