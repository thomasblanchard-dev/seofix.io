import type { Job } from "bullmq";
import { prisma } from "@/lib/prisma";
import {
  generateTitleSuggestion,
  generateMetaSuggestion,
} from "@/lib/seo/ai-suggestions";
import { logger } from "@/lib/logger";
import {
  checkAiCreditsAvailable,
  incrementAiCredits,
  decrementExtraCredits,
} from "@/features/sites/usage-limits";

type GenerateSuggestionsData = {
  auditId: string;
};

export async function processGenerateSuggestions(
  job: Job<GenerateSuggestionsData>,
) {
  const { auditId } = job.data;

  // Look up the org for this audit
  const audit = await prisma.audit.findUnique({
    where: { id: auditId },
    select: { site: { select: { organizationId: true } } },
  });

  if (!audit) {
    logger.error(`Audit ${auditId} not found for suggestion generation`);
    return { auditId, pagesProcessed: 0 };
  }

  const organizationId = audit.site.organizationId;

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

  let pagesProcessed = 0;

  /* eslint-disable no-await-in-loop */
  for (const page of pages) {
    const suggestions: {
      auditPageId: string;
      type: string;
      originalValue: string | null;
      suggestedValue: string;
      reasoning: string | null;
    }[] = [];

    // Check AI credits before each title suggestion
    const titlePeriod = await checkAiCreditsAvailable(organizationId);
    if (!titlePeriod) {
      logger.debug(
        `AI credit limit reached for org ${organizationId}, stopping suggestions`,
      );
      break;
    }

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
      if (titlePeriod.usingExtraCredits) {
        await decrementExtraCredits(organizationId, "ai_credits", 1);
      } else {
        await incrementAiCredits(
          organizationId,
          titlePeriod.periodStart,
          titlePeriod.periodEnd,
          1,
        );
      }
    } catch (error) {
      logger.debug(
        `Failed to generate title suggestion for ${page.url}:`,
        error,
      );
    }

    // Check AI credits before each meta suggestion
    const metaPeriod = await checkAiCreditsAvailable(organizationId);
    if (!metaPeriod) {
      logger.debug(
        `AI credit limit reached for org ${organizationId}, stopping suggestions`,
      );
      // Still save title suggestion if generated
      if (suggestions.length > 0) {
        await prisma.contentSuggestion.createMany({ data: suggestions });
      }
      break;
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
      if (metaPeriod.usingExtraCredits) {
        await decrementExtraCredits(organizationId, "ai_credits", 1);
      } else {
        await incrementAiCredits(
          organizationId,
          metaPeriod.periodStart,
          metaPeriod.periodEnd,
          1,
        );
      }
    } catch (error) {
      logger.debug(
        `Failed to generate meta suggestion for ${page.url}:`,
        error,
      );
    }

    if (suggestions.length > 0) {
      await prisma.contentSuggestion.createMany({ data: suggestions });
    }

    pagesProcessed++;
  }
  /* eslint-enable no-await-in-loop */

  return { auditId, pagesProcessed };
}
