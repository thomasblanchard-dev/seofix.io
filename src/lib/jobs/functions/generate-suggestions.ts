import type { Job } from "bullmq";
import { prisma } from "@/lib/prisma";
import {
  generateTitleSuggestion,
  generateMetaSuggestion,
} from "@/lib/seo/ai-suggestions";
import { logger } from "@/lib/logger";

type GenerateSuggestionsData = {
  auditId: string;
};

export async function processGenerateSuggestions(
  job: Job<GenerateSuggestionsData>,
) {
  const { auditId } = job.data;

  const pages = await prisma.auditPage.findMany({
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

  /* eslint-disable no-await-in-loop */
  for (const page of pages) {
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
  }
  /* eslint-enable no-await-in-loop */

  return { auditId, pagesProcessed: pages.length };
}
