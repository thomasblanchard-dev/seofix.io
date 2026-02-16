import type { Job } from "bullmq";
import { prisma } from "@/lib/prisma";
import { crawlSite } from "@/lib/seo/crawler";
import { detectNiche } from "@/lib/seo/ai-suggestions";
import { logger } from "@/lib/logger";
// AI credit is tracked at the action level (site.action.ts) before this job runs

type AnalyzeNicheData = {
  nicheAnalysisId: string;
  siteUrl: string;
};

export async function processAnalyzeNiche(job: Job<AnalyzeNicheData>) {
  const { nicheAnalysisId, siteUrl } = job.data;

  try {
    await prisma.nicheAnalysis.update({
      where: { id: nicheAnalysisId },
      data: { status: "analyzing" },
    });

    const crawlResult = await crawlSite({ baseUrl: siteUrl, pageLimit: 10 });

    const pageContents = crawlResult.pages.map((p) => ({
      url: p.url,
      title: p.title,
      content: `${p.title ?? ""} ${p.metaDescription ?? ""} ${p.h1 ?? ""}`,
    }));
    const nicheResult = await detectNiche(siteUrl, pageContents);

    await prisma.nicheAnalysis.update({
      where: { id: nicheAnalysisId },
      data: {
        status: "completed",
        niche: nicheResult.niche,
        subNiches: nicheResult.subNiches,
        confidence: nicheResult.confidence,
        keywords: nicheResult.keywords,
        topics: nicheResult.topics,
        competitors: nicheResult.competitors,
        summary: nicheResult.summary,
      },
    });

    return { nicheAnalysisId, niche: nicheResult.niche };
  } catch (error) {
    logger.error(`Niche analysis failed for ${nicheAnalysisId}:`, error);
    await prisma.nicheAnalysis.update({
      where: { id: nicheAnalysisId },
      data: { status: "failed" },
    });
    throw error;
  }
}
