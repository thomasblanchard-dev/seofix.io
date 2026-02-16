import { prisma } from "@/lib/prisma";
import { dayjs } from "@/lib/dayjs";
import { getPlanLimits } from "@/lib/auth/stripe/auth-plans";
import { getRequiredCurrentOrgCache } from "@/lib/react/cache";
import { Suspense } from "react";
import { UsageChart } from "./_components/usage-chart";
import { logger } from "@/lib/logger";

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

  const billingPeriodStart = org.subscription?.periodStart
    ? dayjs(org.subscription.periodStart)
    : dayjs().subtract(1, "month");

  const billingPeriodEnd = billingPeriodStart.add(1, "month");

  const planLimits = getPlanLimits(org.subscription?.plan ?? "free");

  const startDate = billingPeriodStart.toDate();
  const endDate = billingPeriodEnd.toDate();

  // Get all org site IDs for scoping queries
  const orgSites = await prisma.site.findMany({
    where: { organizationId: org.id },
    select: { id: true },
  });
  const siteIds = orgSites.map((s) => s.id);

  // Query crawled pages usage (sum of pagesScanned from completed audits)
  const audits = await prisma.audit.findMany({
    where: {
      siteId: { in: siteIds },
      createdAt: { gte: startDate, lte: endDate },
      status: "completed",
    },
    select: {
      pagesScanned: true,
      createdAt: true,
    },
  });

  // Query AI credits usage (NicheAnalysis + GeneratedContent completed in period)
  const [nicheAnalyses, generatedContent] = await Promise.all([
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
  ]);

  const days = Array.from({ length: billingPeriodEnd.diff(billingPeriodStart, "day") + 1 }, (_, i) => {
    const date = billingPeriodStart.add(i, "day");
    return {
      date: date.format("YYYY-MM-DD"),
      startOfDay: date.startOf("day").toDate(),
      endOfDay: date.endOf("day").toDate(),
    };
  });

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
    return { date, usage: nicheCount + contentCount };
  });

  const totalCrawlPages = crawlData.reduce((sum, d) => sum + d.usage, 0);
  const totalAiCredits = aiCreditData.reduce((sum, d) => sum + d.usage, 0);

  return (
    <UsageChart
      metrics={[
        {
          key: "crawlPages",
          label: "Crawled Pages",
          data: crawlData,
          totalUsage: totalCrawlPages,
          limit: planLimits.crawlPages,
        },
        {
          key: "aiCredits",
          label: "AI Credits",
          data: aiCreditData,
          totalUsage: totalAiCredits,
          limit: planLimits.aiCredits,
        },
      ]}
      billingPeriodStart={startDate}
      billingPeriodEnd={endDate}
    />
  );
}
