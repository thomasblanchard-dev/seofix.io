import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { getRequiredCurrentOrgCache } from "@/lib/react/cache";

import { ScoreCircle } from "./sites/[siteId]/_components/score-circle";

const STATUS_VARIANTS: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  completed: "default",
  crawling: "secondary",
  analyzing: "secondary",
  failed: "destructive",
  pending: "outline",
};

export async function RecentAudits({ orgSlug }: { orgSlug: string }) {
  const org = await getRequiredCurrentOrgCache();

  const audits = await prisma.audit.findMany({
    where: {
      site: { organizationId: org.id },
    },
    select: {
      id: true,
      status: true,
      score: true,
      pagesScanned: true,
      completedAt: true,
      createdAt: true,
      site: {
        select: {
          id: true,
          name: true,
        },
      },
      _count: {
        select: {
          issues: true,
          pages: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-medium">Recent Audits</CardTitle>
        <Link
          href={`/orgs/${orgSlug}/sites`}
          className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-xs transition-colors"
        >
          View all
          <ArrowRight className="size-3" />
        </Link>
      </CardHeader>
      <CardContent>
        {audits.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-muted-foreground text-sm">No audits yet.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {audits.map((audit) => (
              <Link
                key={audit.id}
                href={`/orgs/${orgSlug}/sites/${audit.site.id}/audits/${audit.id}`}
                className="hover:bg-accent flex items-center gap-4 rounded-lg border p-3 transition-colors"
              >
                <div className="flex-shrink-0">
                  <ScoreCircle score={audit.score} size={48} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {audit.site.name}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <Badge
                      variant={STATUS_VARIANTS[audit.status] ?? "outline"}
                      className="capitalize"
                    >
                      {audit.status}
                    </Badge>
                    <span className="text-muted-foreground text-xs">
                      {(
                        audit.completedAt ?? audit.createdAt
                      ).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                </div>
                <div className="flex flex-shrink-0 gap-4 text-right text-xs">
                  <div>
                    <p className="text-muted-foreground">Pages</p>
                    <p className="font-semibold">{audit._count.pages}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Issues</p>
                    <p className="font-semibold">{audit._count.issues}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
