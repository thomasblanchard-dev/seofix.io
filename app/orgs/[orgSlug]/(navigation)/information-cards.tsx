import { AlertTriangle, BarChart3, Clock, Globe } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { getRequiredCurrentOrgCache } from "@/lib/react/cache";

export default async function InformationCards() {
  const org = await getRequiredCurrentOrgCache();

  const [sitesCount, auditsData, issuesCount] = await Promise.all([
    prisma.site.count({ where: { organizationId: org.id } }),
    prisma.audit.findMany({
      where: {
        site: { organizationId: org.id },
        status: "completed",
        score: { not: null },
      },
      select: { score: true, completedAt: true },
      orderBy: { completedAt: "desc" },
    }),
    prisma.auditIssue.count({
      where: {
        audit: { site: { organizationId: org.id } },
      },
    }),
  ]);

  const avgScore =
    auditsData.length > 0
      ? Math.round(
          auditsData.reduce((sum, a) => sum + (a.score ?? 0), 0) /
            auditsData.length,
        )
      : null;

  const latestAuditDate = auditsData[0]?.completedAt ?? null;

  return (
    <div className="flex w-full items-start gap-4 max-lg:flex-col lg:gap-8">
      <Card className="w-full flex-1">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Sites</CardTitle>
          <Globe className="text-muted-foreground size-4" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{sitesCount}</div>
          <p className="text-muted-foreground text-xs">
            Websites being monitored
          </p>
        </CardContent>
      </Card>
      <Card className="w-full flex-1">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Avg SEO Score</CardTitle>
          <BarChart3 className="text-muted-foreground size-4" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {avgScore !== null ? avgScore : "--"}
          </div>
          <p className="text-muted-foreground text-xs">
            Across all completed audits
          </p>
        </CardContent>
      </Card>
      <Card className="w-full flex-1">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Issues</CardTitle>
          <AlertTriangle className="text-muted-foreground size-4" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{issuesCount}</div>
          <p className="text-muted-foreground text-xs">
            Issues detected across all audits
          </p>
        </CardContent>
      </Card>
      <Card className="w-full flex-1">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Latest Audit</CardTitle>
          <Clock className="text-muted-foreground size-4" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {latestAuditDate
              ? latestAuditDate.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              : "--"}
          </div>
          <p className="text-muted-foreground text-xs">
            Most recent completed audit
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
