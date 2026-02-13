import { inngest } from "@/lib/inngest/client";
import { prisma } from "@/lib/prisma";
import {
  generateBlogPost,
  generateLandingPage,
} from "@/lib/seo/ai-suggestions";

export const generateContentFunction = inngest.createFunction(
  { id: "generate-content", retries: 1 },
  { event: "content/generation.requested" },
  async ({ event, step }) => {
    const { contentId, siteUrl, targetKeyword, contentType } = event.data as {
      contentId: string;
      siteUrl: string;
      targetKeyword: string;
      contentType: "blog_post" | "landing_page";
    };

    await step.run("mark-generating", async () => {
      await prisma.generatedContent.update({
        where: { id: contentId },
        data: { status: "generating" },
      });
    });

    // Get site context from latest niche analysis
    const siteContext = await step.run("get-site-context", async () => {
      const content = await prisma.generatedContent.findUnique({
        where: { id: contentId },
        select: { siteId: true },
      });

      if (!content) return { niche: "General", context: "" };

      const nicheAnalysis = await prisma.nicheAnalysis.findFirst({
        where: { siteId: content.siteId, status: "completed" },
        orderBy: { createdAt: "desc" },
        select: { niche: true, summary: true, keywords: true },
      });

      return {
        niche: nicheAnalysis?.niche ?? "General",
        context: nicheAnalysis?.summary ?? "",
      };
    });

    const result = await step.run("generate", async () => {
      if (contentType === "landing_page") {
        return generateLandingPage(
          siteUrl,
          siteContext.niche,
          targetKeyword,
          siteContext.context,
        );
      }
      return generateBlogPost(
        siteUrl,
        siteContext.niche,
        targetKeyword,
        siteContext.context,
      );
    });

    await step.run("store-content", async () => {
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
    });

    return { contentId, title: result.title };
  },
);
