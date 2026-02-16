import { prisma } from "@/lib/prisma";
import { dayjs } from "@/lib/dayjs";
import { getPlanLimits } from "@/lib/auth/stripe/auth-plans";
import type { OverrideLimits } from "@/lib/auth/stripe/auth-plans";
import { ActionError } from "@/lib/errors/action-error";
import type { CurrentOrgPayload } from "@/lib/organizations/get-org";

type BillingPeriod = {
  periodStart: Date;
  periodEnd: Date;
};

export function getBillingPeriod(org: CurrentOrgPayload): BillingPeriod {
  if (org.subscription?.periodStart && org.subscription.periodEnd) {
    return {
      periodStart: new Date(org.subscription.periodStart),
      periodEnd: new Date(org.subscription.periodEnd),
    };
  }

  // Free plan: 1st of current month to 1st of next month
  const periodStart = dayjs().startOf("month").toDate();
  const periodEnd = dayjs().startOf("month").add(1, "month").toDate();

  return { periodStart, periodEnd };
}

export async function getOrCreateUsage(
  organizationId: string,
  periodStart: Date,
  periodEnd: Date,
) {
  return prisma.organizationUsage.upsert({
    where: {
      organizationId_periodStart: {
        organizationId,
        periodStart,
      },
    },
    create: {
      organizationId,
      periodStart,
      periodEnd,
      crawlPages: 0,
      aiCredits: 0,
    },
    update: {},
  });
}

export async function assertCrawlPagesLimit(org: CurrentOrgPayload) {
  const limits = getPlanLimits(
    org.subscription?.plan,
    org.subscription?.overrideLimits as OverrideLimits | undefined,
  );
  const { periodStart, periodEnd } = getBillingPeriod(org);
  const usage = await getOrCreateUsage(org.id, periodStart, periodEnd);

  if (usage.crawlPages >= limits.crawlPages) {
    throw new ActionError(
      `You have reached your monthly limit of ${limits.crawlPages} crawled pages. Please upgrade to crawl more.`,
    );
  }

  const remainingPages = limits.crawlPages - usage.crawlPages;

  return { remainingPages, periodStart, periodEnd };
}

export async function assertAiCreditsLimit(org: CurrentOrgPayload) {
  const limits = getPlanLimits(
    org.subscription?.plan,
    org.subscription?.overrideLimits as OverrideLimits | undefined,
  );
  const { periodStart, periodEnd } = getBillingPeriod(org);
  const usage = await getOrCreateUsage(org.id, periodStart, periodEnd);

  if (usage.aiCredits >= limits.aiCredits) {
    throw new ActionError(
      `You have reached your monthly limit of ${limits.aiCredits} AI credits. Please upgrade for more.`,
    );
  }

  return { periodStart, periodEnd };
}

export async function incrementCrawlPages(
  organizationId: string,
  periodStart: Date,
  periodEnd: Date,
  amount: number,
) {
  return prisma.organizationUsage.upsert({
    where: {
      organizationId_periodStart: {
        organizationId,
        periodStart,
      },
    },
    create: {
      organizationId,
      periodStart,
      periodEnd,
      crawlPages: amount,
      aiCredits: 0,
    },
    update: {
      crawlPages: { increment: amount },
    },
  });
}

export async function incrementAiCredits(
  organizationId: string,
  periodStart: Date,
  periodEnd: Date,
  amount: number,
) {
  return prisma.organizationUsage.upsert({
    where: {
      organizationId_periodStart: {
        organizationId,
        periodStart,
      },
    },
    create: {
      organizationId,
      periodStart,
      periodEnd,
      crawlPages: 0,
      aiCredits: amount,
    },
    update: {
      aiCredits: { increment: amount },
    },
  });
}

/**
 * Check if AI credits are available for the given org (used by background jobs).
 * Returns the billing period if credits are available, null otherwise.
 */
export async function checkAiCreditsAvailable(
  organizationId: string,
): Promise<BillingPeriod | null> {
  const subscription = await prisma.subscription.findFirst({
    where: {
      referenceId: organizationId,
      OR: [
        { status: "active" },
        { status: "trialing" },
        { status: "past_due" },
      ],
    },
  });

  const plan = subscription?.plan ?? "free";
  const limits = getPlanLimits(
    plan,
    subscription?.overrideLimits as OverrideLimits | undefined,
  );

  let periodStart: Date;
  let periodEnd: Date;

  if (subscription?.periodStart && subscription.periodEnd) {
    periodStart = new Date(subscription.periodStart);
    periodEnd = new Date(subscription.periodEnd);
  } else {
    periodStart = dayjs().startOf("month").toDate();
    periodEnd = dayjs().startOf("month").add(1, "month").toDate();
  }

  const usage = await getOrCreateUsage(organizationId, periodStart, periodEnd);

  if (usage.aiCredits >= limits.aiCredits) {
    return null;
  }

  return { periodStart, periodEnd };
}
