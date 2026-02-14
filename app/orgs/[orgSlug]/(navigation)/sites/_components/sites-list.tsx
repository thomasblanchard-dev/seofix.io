import { Typography } from "@/components/nowts/typography";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SiteWithLatestAudit } from "@/query/site/get-sites";
import { Globe } from "lucide-react";
import Link from "next/link";
import { SiteCardMenu } from "./site-card-menu";

type SitesListProps = {
  sites: SiteWithLatestAudit[];
  orgSlug: string;
};

function getScoreColor(score: number | null) {
  if (score === null) return "text-muted-foreground";
  if (score >= 80) return "text-green-600";
  if (score >= 50) return "text-yellow-600";
  return "text-red-600";
}

export function SitesList({ sites, orgSlug }: SitesListProps) {
  if (sites.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-2 py-12">
          <Globe className="text-muted-foreground size-12" />
          <Typography variant="h3">No sites yet</Typography>
          <Typography className="text-muted-foreground">
            Add your first website to start auditing its SEO.
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {sites.map((site) => {
        const latestAudit = site.audits[0] as
          | (typeof site.audits)[number]
          | undefined;
        const score = latestAudit?.score ?? null;

        return (
          <Link key={site.id} href={`/orgs/${orgSlug}/sites/${site.id}`}>
            <Card className="transition-shadow hover:shadow-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="truncate text-sm font-medium">
                  {site.name}
                </CardTitle>
                <SiteCardMenu siteId={site.id} siteName={site.name} />
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <Typography className="text-muted-foreground truncate text-xs">
                  {site.url}
                </Typography>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {score !== null ? (
                      <span
                        className={`text-2xl font-bold ${getScoreColor(score)}`}
                      >
                        {score}
                      </span>
                    ) : (
                      <span className="text-muted-foreground text-sm">
                        {latestAudit?.status === "crawling" ||
                        latestAudit?.status === "analyzing"
                          ? "Auditing..."
                          : "No audit yet"}
                      </span>
                    )}
                  </div>
                  <span className="text-muted-foreground text-xs">
                    {site._count.audits} audits
                  </span>
                </div>
              </CardContent>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
