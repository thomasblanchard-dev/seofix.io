import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { getRequiredCurrentOrgCache } from "@/lib/react/cache";

import { IssueBadge } from "./sites/[siteId]/_components/issue-badge";

const SEVERITY_ORDER: Record<string, number> = {
  critical: 0,
  warning: 1,
  info: 2,
};

export async function TopIssues() {
  const org = await getRequiredCurrentOrgCache();

  const issues = await prisma.auditIssue.findMany({
    where: {
      audit: { site: { organizationId: org.id } },
    },
    select: {
      id: true,
      severity: true,
      category: true,
      message: true,
      auditPage: {
        select: {
          url: true,
        },
      },
      audit: {
        select: {
          site: {
            select: {
              name: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  // Sort by severity (critical first) then take top 8
  const sorted = issues
    .sort(
      (a, b) =>
        (SEVERITY_ORDER[a.severity] ?? 2) - (SEVERITY_ORDER[b.severity] ?? 2),
    )
    .slice(0, 8);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">Top Issues</CardTitle>
      </CardHeader>
      <CardContent>
        {sorted.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-muted-foreground text-sm">No issues found.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {sorted.map((issue) => (
              <div
                key={issue.id}
                className="flex flex-col gap-1 border-b pb-3 last:border-b-0 last:pb-0"
              >
                <div className="flex items-center gap-2">
                  <IssueBadge severity={issue.severity} />
                  <span className="text-muted-foreground text-xs capitalize">
                    {issue.category}
                  </span>
                  <span className="text-muted-foreground text-xs">
                    {issue.audit.site.name}
                  </span>
                </div>
                <p className="text-sm font-medium">{issue.message}</p>
                {issue.auditPage ? (
                  <p className="text-muted-foreground truncate text-xs">
                    {issue.auditPage.url}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
