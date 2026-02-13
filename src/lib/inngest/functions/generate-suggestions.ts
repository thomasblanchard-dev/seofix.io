import { inngest } from "@/lib/inngest/client";
import { prisma } from "@/lib/prisma";
import {
  generateTitleSuggestion,
  generateMetaSuggestion,
} from "@/lib/seo/ai-suggestions";
import { logger } from "@/lib/logger";

export const generateSuggestionsFunction = inngest.createFunction(
  { id: "generate-ai-suggestions", retries: 1 },
  { event: "audit/ai-suggestions.requested" },
  async ({ event, step }) => {
    const { auditId } = event.data as { auditId: string };

    const pages = await step.run("get-pages-with-issues", async () => {
      return prisma.auditPage.findMany({
        where: {
          auditId,
          issues: { some: {} },
        },
        select: {
          id: true,
          url: true,
          title: true,
          metaDescription: true,
        },
        take: 20,
      });
    });

    // Process pages sequentially — each step must be unique for Inngest
    for (let i = 0; i < pages.length; i++) {
      const page = pages[i];

      // eslint-disable-next-line no-await-in-loop
      await step.run(`suggestions-page-${i}`, async () => {
        const suggestions: {
          auditPageId: string;
          type: string;
          originalValue: string | null;
          suggestedValue: string;
          reasoning: string | null;
        }[] = [];

        try {
          const titleResult = await generateTitleSuggestion(
            page.title,
            "",
            page.url,
          );
          suggestions.push({
            auditPageId: page.id,
            type: "title",
            originalValue: page.title,
            suggestedValue: titleResult.suggestedTitle,
            reasoning: titleResult.reasoning,
          });
        } catch (error) {
          logger.debug(
            `Failed to generate title suggestion for ${page.url}:`,
            error,
          );
        }

        try {
          const metaResult = await generateMetaSuggestion(
            page.metaDescription,
            "",
            page.url,
          );
          suggestions.push({
            auditPageId: page.id,
            type: "meta_description",
            originalValue: page.metaDescription,
            suggestedValue: metaResult.suggestedMeta,
            reasoning: metaResult.reasoning,
          });
        } catch (error) {
          logger.debug(
            `Failed to generate meta suggestion for ${page.url}:`,
            error,
          );
        }

        if (suggestions.length > 0) {
          await prisma.contentSuggestion.createMany({ data: suggestions });
        }
      });
    }

    return { auditId, pagesProcessed: pages.length };
  },
);
