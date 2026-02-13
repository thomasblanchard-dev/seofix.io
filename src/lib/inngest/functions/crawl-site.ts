import { inngest } from "@/lib/inngest/client";
import { prisma } from "@/lib/prisma";
import { crawlSite } from "@/lib/seo/crawler";
import { analyzeSite } from "@/lib/seo/analyzer";
import { calculateScore } from "@/lib/seo/scorer";
import { logger } from "@/lib/logger";

export const crawlSiteFunction = inngest.createFunction(
  { id: "crawl-site", retries: 1 },
  { event: "audit/crawl.requested" },
  async ({ event, step }) => {
    const { auditId, siteUrl, pageLimit } = event.data as {
      auditId: string;
      siteUrl: string;
      pageLimit: number;
    };

    // Mark as crawling
    await step.run("mark-crawling", async () => {
      await prisma.audit.update({
        where: { id: auditId },
        data: { status: "crawling", startedAt: new Date() },
      });
    });

    // Crawl pages
    const crawlResult = await step.run("crawl-pages", async () => {
      logger.debug(`Starting crawl for audit ${auditId}: ${siteUrl}`);
      return crawlSite({ baseUrl: siteUrl, pageLimit });
    });

    // Store audit pages
    await step.run("store-pages", async () => {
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
          isIndexable: page.isIndexable,
        })),
      });
    });

    // Mark as analyzing
    await step.run("mark-analyzing", async () => {
      await prisma.audit.update({
        where: { id: auditId },
        data: { status: "analyzing" },
      });
    });

    // Analyze issues
    const issues = await step.run("analyze-issues", async () => {
      return analyzeSite(crawlResult);
    });

    // Store issues
    await step.run("store-issues", async () => {
      // Get page ID mapping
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
    });

    // Calculate score and mark completed
    const scoreResult = await step.run("calculate-score", async () => {
      return calculateScore(issues);
    });

    await step.run("mark-completed", async () => {
      await prisma.audit.update({
        where: { id: auditId },
        data: {
          status: "completed",
          score: scoreResult.total,
          scoreBreakdown: scoreResult.breakdown,
          completedAt: new Date(),
        },
      });
    });

    return { auditId, score: scoreResult.total };
  },
);
