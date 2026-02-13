import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Layout,
  LayoutContent,
  LayoutHeader,
  LayoutTitle,
} from "@/features/page/layout";
import { combineWithParentMetadata } from "@/lib/metadata";
import { getRequiredCurrentOrgCache } from "@/lib/react/cache";
import { getAudits } from "@/query/site/get-audits";
import { getSite } from "@/query/site/get-site";
import { ScoreCircle } from "../_components/score-circle";

export const generateMetadata = combineWithParentMetadata({
  title: "Audit History",
  description: "View your website SEO audit history.",
});

export default function Page(
  props: PageProps<"/orgs/[orgSlug]/sites/[siteId]/audits">,
) {
  return (
    <Suspense fallback={null}>
      <RoutePage {...props} />
    </Suspense>
  );
}

async function RoutePage(
  props: PageProps<"/orgs/[orgSlug]/sites/[siteId]/audits">,
) {
  const params = await props.params;
  const org = await getRequiredCurrentOrgCache();
  const site = await getSite(params.siteId, org.id);

  if (!site) {
    notFound();
  }

  const audits = await getAudits(params.siteId);

  const getStatusBadge = (
    status: string,
  ): "default" | "secondary" | "destructive" | "outline" => {
    const variants: Record<
      string,
      "default" | "secondary" | "destructive" | "outline"
    > = {
      completed: "default",
      in_progress: "secondary",
      failed: "destructive",
      pending: "outline",
    };
    return variants[status] ?? "outline";
  };

  return (
    <Layout size="lg">
      <LayoutHeader>
        <LayoutTitle>Audit History</LayoutTitle>
      </LayoutHeader>
      <LayoutContent>
        {audits.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">No audits yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="flex flex-col gap-4">
            {audits.map((audit) => (
              <a
                key={audit.id}
                href={`/orgs/${params.orgSlug}/sites/${params.siteId}/audits/${audit.id}`}
                className="block transition-opacity hover:opacity-80"
              >
                <Card className="cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0">
                        <ScoreCircle score={audit.score} size={80} />
                      </div>

                      <div className="flex-1">
                        <div className="mb-3 flex items-center gap-2">
                          <Badge variant={getStatusBadge(audit.status)}>
                            {audit.status}
                          </Badge>
                          <span className="text-muted-foreground text-sm">
                            {audit.completedAt
                              ? new Date(audit.completedAt).toLocaleDateString(
                                  undefined,
                                  {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  },
                                )
                              : "In progress"}
                          </span>
                        </div>

                        <div className="flex gap-6 text-sm">
                          <div>
                            <p className="text-muted-foreground">
                              Pages Scanned
                            </p>
                            <p className="font-semibold">
                              {audit._count.pages}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Issues</p>
                            <p className="font-semibold">
                              {audit._count.issues}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </a>
            ))}
          </div>
        )}
      </LayoutContent>
    </Layout>
  );
}
