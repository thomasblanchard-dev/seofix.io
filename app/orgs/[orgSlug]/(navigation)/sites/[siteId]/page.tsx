"use server";

import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AlertCircle, BarChart3, CheckCircle2 } from "lucide-react";
import type { Prisma } from "@/generated/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { combineWithParentMetadata } from "@/lib/metadata";
import { getRequiredCurrentOrgCache } from "@/lib/react/cache";
import { getSite } from "@/query/site/get-site";
import { prisma } from "@/lib/prisma";
import { AuditButton } from "./_components/audit-button";
import { ScoreBreakdown } from "./_components/score-breakdown";
import { ScoreCircle } from "./_components/score-circle";
import { SiteCreatedToast } from "./_components/site-created-toast";

export const generateMetadata = combineWithParentMetadata({
  title: "Site Overview",
  description: "View site audit results and SEO health",
});

async function SiteOverviewContent({
  siteId,
  organizationId,
}: {
  siteId: string;
  organizationId: string;
}) {
  const site = await getSite(siteId, organizationId);

  if (!site) {
    notFound();
  }

  const auditSelect = {
    id: true,
    score: true,
    scoreBreakdown: true,
    createdAt: true,
    _count: {
      select: {
        pages: true,
        issues: true,
      },
    },
  } satisfies Prisma.AuditSelect;

  const latestAudit = await prisma.audit.findFirst({
    where: { siteId },
    orderBy: { createdAt: "desc" },
    select: auditSelect,
  });

  const totalPages = latestAudit?._count.pages ?? 0;
  const totalIssues = latestAudit?._count.issues ?? 0;
  const score = latestAudit?.score ?? null;
  const scoreBreakdown = latestAudit?.scoreBreakdown as {
    technical: number;
    content: number;
    links: number;
    performance: number;
  } | null;

  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:gap-6">
        <Card className="flex flex-col items-center justify-center gap-4 p-6">
          <ScoreCircle score={score} size={140} />
          <AuditButton siteId={siteId} />
        </Card>

        <div className="flex flex-1 flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm font-medium">
                <BarChart3 className="h-4 w-4" />
                Pages Scanned
              </CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-bold">
              {totalPages}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm font-medium">
                <AlertCircle className="h-4 w-4" />
                Issues Found
              </CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-bold">
              {totalIssues}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm font-medium">
                <CheckCircle2 className="h-4 w-4" />
                Last Audit
              </CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground text-sm">
              {latestAudit?.createdAt
                ? new Date(latestAudit.createdAt).toLocaleDateString()
                : "Never"}
            </CardContent>
          </Card>
        </div>
      </div>

      {scoreBreakdown && <ScoreBreakdown breakdown={scoreBreakdown} />}
    </div>
  );
}

export default async function SiteOverviewPage(
  props: PageProps<"/orgs/[orgSlug]/sites/[siteId]">,
) {
  const org = await getRequiredCurrentOrgCache();
  const params = await props.params;
  const searchParams = await props.searchParams;

  const toastVariant =
    searchParams.created === "true"
      ? ("created" as const)
      : searchParams.existing === "true"
        ? ("existing" as const)
        : null;

  return (
    <>
      {toastVariant && <SiteCreatedToast variant={toastVariant} />}
      <Suspense fallback={<div>Loading...</div>}>
        <SiteOverviewContent siteId={params.siteId} organizationId={org.id} />
      </Suspense>
    </>
  );
}
