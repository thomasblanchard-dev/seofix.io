"use server";

import { prisma } from "@/lib/prisma";
import { orgAction } from "@/lib/actions/safe-actions";
import { queues } from "@/lib/jobs/client";
import { getPlanLimits } from "@/lib/auth/stripe/auth-plans";
import { ActionError } from "@/lib/errors/action-error";
import {
  CreateSiteSchema,
  UpdateSiteSchema,
  GenerateContentSchema,
} from "./site.schema";
import {
  assertCrawlPagesLimit,
  assertAiCreditsLimit,
  incrementCrawlPages,
  incrementAiCredits,
  decrementExtraCredits,
} from "./usage-limits";
import { z } from "zod";

export const createSiteAction = orgAction
  .metadata({})
  .inputSchema(CreateSiteSchema)
  .action(async ({ parsedInput: { url, name }, ctx: { org } }) => {
    const limits = getPlanLimits(
      org.subscription?.plan,
      org.subscription?.overrideLimits as Record<string, number> | undefined,
    );

    const siteCount = await prisma.site.count({
      where: { organizationId: org.id },
    });

    if (siteCount >= limits.projects) {
      throw new ActionError(
        `You have reached your plan limit of ${limits.projects} sites. Please upgrade to add more.`,
      );
    }

    const site = await prisma.site.create({
      data: {
        url,
        name,
        organizationId: org.id,
      },
    });

    return site;
  });

export const updateSiteAction = orgAction
  .metadata({})
  .inputSchema(UpdateSiteSchema)
  .action(async ({ parsedInput: { id, url, name }, ctx: { org } }) => {
    const site = await prisma.site.findFirst({
      where: { id, organizationId: org.id },
    });

    if (!site) {
      throw new ActionError("Site not found.");
    }

    return prisma.site.update({
      where: { id },
      data: { url, name },
    });
  });

export const deleteSiteAction = orgAction
  .metadata({})
  .inputSchema(z.object({ id: z.string() }))
  .action(async ({ parsedInput: { id }, ctx: { org } }) => {
    const site = await prisma.site.findFirst({
      where: { id, organizationId: org.id },
    });

    if (!site) {
      throw new ActionError("Site not found.");
    }

    await prisma.site.delete({ where: { id } });

    return { deleted: true };
  });

export const startAuditAction = orgAction
  .metadata({})
  .inputSchema(z.object({ siteId: z.string() }))
  .action(async ({ parsedInput: { siteId }, ctx: { org } }) => {
    const site = await prisma.site.findFirst({
      where: { id: siteId, organizationId: org.id },
    });

    if (!site) {
      throw new ActionError("Site not found.");
    }

    const { remainingPages, remainingPlanPages, periodStart, periodEnd } =
      await assertCrawlPagesLimit(org);

    const audit = await prisma.audit.create({
      data: {
        siteId,
        pageLimit: remainingPages,
      },
    });

    // Consume plan credits first, then extra credits for the remainder
    if (remainingPlanPages > 0) {
      await incrementCrawlPages(
        org.id,
        periodStart,
        periodEnd,
        remainingPlanPages,
      );
    }

    const extraToConsume = remainingPages - remainingPlanPages;
    if (extraToConsume > 0) {
      await decrementExtraCredits(org.id, "crawl_pages", extraToConsume);
    }

    await queues.auditCrawl.add("crawl", {
      auditId: audit.id,
      siteUrl: site.url,
      pageLimit: remainingPages,
    });

    return audit;
  });

export const startNicheAnalysisAction = orgAction
  .metadata({})
  .inputSchema(z.object({ siteId: z.string() }))
  .action(async ({ parsedInput: { siteId }, ctx: { org } }) => {
    const site = await prisma.site.findFirst({
      where: { id: siteId, organizationId: org.id },
    });

    if (!site) {
      throw new ActionError("Site not found.");
    }

    const { periodStart, periodEnd, useExtraCredits } =
      await assertAiCreditsLimit(org);

    const analysis = await prisma.nicheAnalysis.create({
      data: { siteId },
    });

    if (useExtraCredits) {
      await decrementExtraCredits(org.id, "ai_credits", 1);
    } else {
      await incrementAiCredits(org.id, periodStart, periodEnd, 1);
    }

    await queues.nicheAnalysis.add("analyze", {
      nicheAnalysisId: analysis.id,
      siteUrl: site.url,
    });

    return analysis;
  });

export const generateContentAction = orgAction
  .metadata({})
  .inputSchema(GenerateContentSchema)
  .action(
    async ({
      parsedInput: { siteId, targetKeyword, contentType },
      ctx: { org },
    }) => {
      const site = await prisma.site.findFirst({
        where: { id: siteId, organizationId: org.id },
      });

      if (!site) {
        throw new ActionError("Site not found.");
      }

      const { periodStart, periodEnd, useExtraCredits } =
        await assertAiCreditsLimit(org);

      const content = await prisma.generatedContent.create({
        data: {
          siteId,
          type: contentType,
          targetKeyword,
        },
      });

      if (useExtraCredits) {
        await decrementExtraCredits(org.id, "ai_credits", 1);
      } else {
        await incrementAiCredits(org.id, periodStart, periodEnd, 1);
      }

      await queues.contentGeneration.add("generate", {
        contentId: content.id,
        siteUrl: site.url,
        targetKeyword,
        contentType,
      });

      return content;
    },
  );

export const updateSuggestionStatusAction = orgAction
  .metadata({})
  .inputSchema(
    z.object({
      suggestionId: z.string(),
      status: z.enum(["accepted", "rejected"]),
    }),
  )
  .action(async ({ parsedInput: { suggestionId, status }, ctx: { org } }) => {
    // Verify the suggestion belongs to the org
    const suggestion = await prisma.contentSuggestion.findFirst({
      where: {
        id: suggestionId,
        auditPage: {
          audit: {
            site: {
              organizationId: org.id,
            },
          },
        },
      },
    });

    if (!suggestion) {
      throw new ActionError("Suggestion not found.");
    }

    return prisma.contentSuggestion.update({
      where: { id: suggestionId },
      data: { status },
    });
  });
