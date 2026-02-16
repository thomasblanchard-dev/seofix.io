import type { Job } from "bullmq";
import { prisma } from "@/lib/prisma";
import {
  generateBlogPost,
  generateLandingPage,
} from "@/lib/seo/ai-suggestions";
import { logger } from "@/lib/logger";
// AI credit is tracked at the action level (site.action.ts) before this job runs

type GenerateContentData = {
  contentId: string;
  siteUrl: string;
  targetKeyword: string;
  contentType: "blog_post" | "landing_page";
};

export async function processGenerateContent(job: Job<GenerateContentData>) {
  const { contentId, siteUrl, targetKeyword, contentType } = job.data;

  try {
    await prisma.generatedContent.update({
      where: { id: contentId },
      data: { status: "generating" },
    });

    // Get site context from latest niche analysis
    const content = await prisma.generatedContent.findUnique({
      where: { id: contentId },
      select: { siteId: true },
    });

    let siteContext = { niche: "General", context: "" };

    if (content) {
      const nicheAnalysis = await prisma.nicheAnalysis.findFirst({
        where: { siteId: content.siteId, status: "completed" },
        orderBy: { createdAt: "desc" },
        select: { niche: true, summary: true, keywords: true },
      });

      siteContext = {
        niche: nicheAnalysis?.niche ?? "General",
        context: nicheAnalysis?.summary ?? "",
      };
    }

    const result =
      contentType === "landing_page"
        ? await generateLandingPage(
            siteUrl,
            siteContext.niche,
            targetKeyword,
            siteContext.context,
          )
        : await generateBlogPost(
            siteUrl,
            siteContext.niche,
            targetKeyword,
            siteContext.context,
          );

    await prisma.generatedContent.update({
      where: { id: contentId },
      data: {
        status: "completed",
        title: result.title,
        slug: result.slug,
        metaDescription: result.metaDescription,
        content: result.content,
        wordCount: result.wordCount,
      },
    });

    return { contentId, title: result.title };
  } catch (error) {
    logger.error(`Content generation failed for ${contentId}:`, error);
    await prisma.generatedContent.update({
      where: { id: contentId },
      data: { status: "failed" },
    });
    throw error;
  }
}
