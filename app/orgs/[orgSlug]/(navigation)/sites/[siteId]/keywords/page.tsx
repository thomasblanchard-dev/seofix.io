import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Layout,
  LayoutContent,
  LayoutHeader,
  LayoutTitle,
} from "@/features/page/layout";
import { getOrgPlanLimits } from "@/lib/auth/stripe/auth-plans";
import { combineWithParentMetadata } from "@/lib/metadata";
import { getRequiredCurrentOrgCache } from "@/lib/react/cache";
import { getSite } from "@/query/site/get-site";
import { prisma } from "@/lib/prisma";
import { NicheButton } from "./_components/niche-button";

export const generateMetadata = combineWithParentMetadata({
  title: "Keywords & Niche",
  description: "View niche analysis and keyword recommendations",
});

export default function Page(
  props: PageProps<"/orgs/[orgSlug]/sites/[siteId]/keywords">,
) {
  return (
    <Suspense fallback={null}>
      <RoutePage {...props} />
    </Suspense>
  );
}

async function RoutePage(
  props: PageProps<"/orgs/[orgSlug]/sites/[siteId]/keywords">,
) {
  const params = await props.params;
  const org = await getRequiredCurrentOrgCache();
  const site = await getSite(params.siteId, org.id);

  if (!site) {
    notFound();
  }

  if (getOrgPlanLimits(org.subscription).aiCredits <= 0) {
    redirect(`/orgs/${params.orgSlug}/sites/${params.siteId}`);
  }

  const analysis = await prisma.nicheAnalysis.findFirst({
    where: { siteId: params.siteId, site: { organizationId: org.id } },
    orderBy: { createdAt: "desc" },
  });

  const keywords = (analysis?.keywords as string[] | null) ?? [];
  const topics = (analysis?.topics as string[] | null) ?? [];
  const competitors = (analysis?.competitors as string[] | null) ?? [];

  return (
    <Layout size="lg">
      <LayoutHeader>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <LayoutTitle>Keywords & Niche</LayoutTitle>
          <NicheButton siteId={params.siteId} />
        </div>
      </LayoutHeader>
      <LayoutContent>
        {!analysis ? (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">
                No niche analysis yet. Click the button above to start.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="flex flex-col gap-4">
            {analysis.status !== "completed" && (
              <Card>
                <CardContent className="py-4">
                  <p className="text-muted-foreground text-sm">
                    Analyzing... This may take a few minutes.
                  </p>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Niche Analysis</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div>
                  <p className="text-muted-foreground text-xs font-medium">
                    Niche
                  </p>
                  <p className="text-lg font-semibold">
                    {analysis.niche ?? "—"}
                  </p>
                </div>

                {analysis.confidence !== null && (
                  <div>
                    <p className="text-muted-foreground text-xs font-medium">
                      Confidence
                    </p>
                    <p className="text-lg font-semibold">
                      {Math.round(analysis.confidence * 100)}%
                    </p>
                  </div>
                )}

                {analysis.summary && (
                  <div>
                    <p className="text-muted-foreground text-xs font-medium">
                      Summary
                    </p>
                    <p className="text-sm">{analysis.summary}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {keywords.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Keywords</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {keywords.map((keyword, index) => (
                      <Badge key={index} variant="secondary">
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {topics.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Topics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {topics.map((topic, index) => (
                      <Badge key={index} variant="outline">
                        {topic}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {competitors.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Competitors</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="flex flex-col gap-2">
                    {competitors.map((competitor, index) => (
                      <li key={index} className="text-sm">
                        {competitor}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </LayoutContent>
    </Layout>
  );
}
