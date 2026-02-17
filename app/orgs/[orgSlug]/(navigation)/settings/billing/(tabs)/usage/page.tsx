import { prisma } from "@/lib/prisma";
import { dayjs } from "@/lib/dayjs";
import { getPlanLimits } from "@/lib/auth/stripe/auth-plans";
import { getRequiredCurrentOrgCache } from "@/lib/react/cache";
import { Suspense } from "react";
import { UsageChart } from "./_components/usage-chart";
import {
  getBillingPeriod,
  getExtraCredits,
  getOrCreateUsage,
} from "@/features/sites/usage-limits";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <BillingUsagePage />
    </Suspense>
  );
}

async function BillingUsagePage() {
  const org = await getRequiredCurrentOrgCache({
    permissions: {
      subscription: ["manage"],
    },
  });

  const { periodStart: startDate, periodEnd: endDate } = getBillingPeriod(org);
  const billingPeriodStart = dayjs(startDate);
  const billingPeriodEnd = dayjs(endDate);

  const planLimits = getPlanLimits(org.subscription?.plan ?? "free");

  // Get usage totals and extra credits balance
  const [usage, extraCredits] = await Promise.all([
    getOrCreateUsage(org.id, startDate, endDate),
    getExtraCredits(org.id),
  ]);

  // Get all org site IDs for scoping daily breakdown queries
  const orgSites = await prisma.site.findMany({
    where: { organizationId: org.id },
    select: { id: true },
  });
  const siteIds = orgSites.map((s) => s.id);

  // Query daily breakdown data for charts
  const [audits, nicheAnalyses, generatedContent, contentSuggestions] =
    await Promise.all([
      prisma.audit.findMany({
        where: {
          siteId: { in: siteIds },
          createdAt: { gte: startDate, lte: endDate },
          status: "completed",
        },
        select: {
          pagesScanned: true,
          createdAt: true,
        },
      }),
      prisma.nicheAnalysis.findMany({
        where: {
          siteId: { in: siteIds },
          createdAt: { gte: startDate, lte: endDate },
          status: "completed",
        },
        select: { createdAt: true },
      }),
      prisma.generatedContent.findMany({
        where: {
          siteId: { in: siteIds },
          createdAt: { gte: startDate, lte: endDate },
          status: "completed",
        },
        select: { createdAt: true },
      }),
      prisma.contentSuggestion.findMany({
        where: {
          auditPage: {
            audit: {
              site: {
                organizationId: org.id,
              },
            },
          },
          createdAt: { gte: startDate, lte: endDate },
        },
        select: { createdAt: true },
      }),
    ]);

  const days = Array.from(
    { length: billingPeriodEnd.diff(billingPeriodStart, "day") + 1 },
    (_, i) => {
      const date = billingPeriodStart.add(i, "day");
      return {
        date: date.format("YYYY-MM-DD"),
        startOfDay: date.startOf("day").toDate(),
        endOfDay: date.endOf("day").toDate(),
      };
    },
  );

  const crawlData = days.map(({ date, startOfDay, endOfDay }) => {
    const dayUsage = audits
      .filter((a) => a.createdAt >= startOfDay && a.createdAt <= endOfDay)
      .reduce((sum, a) => sum + a.pagesScanned, 0);
    return { date, usage: dayUsage };
  });

  const aiCreditData = days.map(({ date, startOfDay, endOfDay }) => {
    const nicheCount = nicheAnalyses.filter(
      (n) => n.createdAt >= startOfDay && n.createdAt <= endOfDay,
    ).length;
    const contentCount = generatedContent.filter(
      (c) => c.createdAt >= startOfDay && c.createdAt <= endOfDay,
    ).length;
    const suggestionCount = contentSuggestions.filter(
      (s) => s.createdAt >= startOfDay && s.createdAt <= endOfDay,
    ).length;
    return { date, usage: nicheCount + contentCount + suggestionCount };
  });

  return (
    <UsageChart
      metrics={[
        {
          key: "crawlPages",
          label: "Crawled Pages",
          data: crawlData,
          totalUsage: usage.crawlPages,
          limit: planLimits.crawlPages,
          extraBalance: extraCredits.crawlPages,
        },
        {
          key: "aiCredits",
          label: "AI Credits",
          data: aiCreditData,
          totalUsage: usage.aiCredits,
          limit: planLimits.aiCredits,
          extraBalance: extraCredits.aiCredits,
        },
      ]}
      billingPeriodStart={startDate}
      billingPeriodEnd={endDate}
    />
  );
}
