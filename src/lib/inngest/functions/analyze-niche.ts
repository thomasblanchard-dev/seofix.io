import { inngest } from "@/lib/inngest/client";
import { prisma } from "@/lib/prisma";
import { crawlSite } from "@/lib/seo/crawler";
import { detectNiche } from "@/lib/seo/ai-suggestions";

export const analyzeNicheFunction = inngest.createFunction(
  { id: "analyze-niche", retries: 1 },
  { event: "niche/analysis.requested" },
  async ({ event, step }) => {
    const { nicheAnalysisId, siteUrl } = event.data as {
      nicheAnalysisId: string;
      siteUrl: string;
    };

    await step.run("mark-analyzing", async () => {
      await prisma.nicheAnalysis.update({
        where: { id: nicheAnalysisId },
        data: { status: "analyzing" },
      });
    });

    const crawlResult = await step.run("crawl-for-niche", async () => {
      return crawlSite({ baseUrl: siteUrl, pageLimit: 10 });
    });

    const nicheResult = await step.run("detect-niche", async () => {
      const pageContents = crawlResult.pages.map((p) => ({
        url: p.url,
        title: p.title,
        content: `${p.title ?? ""} ${p.metaDescription ?? ""} ${p.h1 ?? ""}`,
      }));
      return detectNiche(siteUrl, pageContents);
    });

    await step.run("store-result", async () => {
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
    });

    return { nicheAnalysisId, niche: nicheResult.niche };
  },
);
