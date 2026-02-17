import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
import { SuggestionActions } from "./_components/suggestion-actions";

export const generateMetadata = combineWithParentMetadata({
  title: "Content Suggestions",
  description: "View and manage AI-generated content suggestions",
});

export default function Page(
  props: PageProps<"/orgs/[orgSlug]/sites/[siteId]/content">,
) {
  return (
    <Suspense fallback={null}>
      <RoutePage {...props} />
    </Suspense>
  );
}

async function RoutePage(
  props: PageProps<"/orgs/[orgSlug]/sites/[siteId]/content">,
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

  const suggestions = await prisma.contentSuggestion.findMany({
    where: {
      auditPage: {
        audit: { siteId: params.siteId, site: { organizationId: org.id } },
      },
    },
    include: { auditPage: { select: { url: true } } },
    orderBy: { createdAt: "desc" },
  });

  const getTypeColor = (
    type: string,
  ): "default" | "secondary" | "destructive" | "outline" => {
    const colorMap: Record<
      string,
      "default" | "secondary" | "destructive" | "outline"
    > = {
      title: "default",
      meta_description: "secondary",
      h1: "secondary",
      og_title: "outline",
      og_description: "outline",
    };
    return colorMap[type] ?? "outline";
  };

  const capitalizeType = (type: string): string => {
    return type
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const getStatusBadge = (
    status: string,
  ): "default" | "secondary" | "destructive" | "outline" => {
    const variants: Record<
      string,
      "default" | "secondary" | "destructive" | "outline"
    > = {
      pending: "outline",
      accepted: "default",
      rejected: "destructive",
    };
    return variants[status] ?? "outline";
  };

  return (
    <Layout size="lg">
      <LayoutHeader>
        <LayoutTitle>Content Suggestions</LayoutTitle>
      </LayoutHeader>
      <LayoutContent>
        {suggestions.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">
                No content suggestions yet. Run an audit to get started.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="flex flex-col gap-4">
            {suggestions.map((suggestion) => (
              <Card key={suggestion.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex flex-1 flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <Badge variant={getTypeColor(suggestion.type)}>
                          {capitalizeType(suggestion.type)}
                        </Badge>
                        <Badge variant={getStatusBadge(suggestion.status)}>
                          {suggestion.status}
                        </Badge>
                      </div>
                      <p className="text-muted-foreground text-sm">
                        {suggestion.auditPage.url}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  {suggestion.originalValue && (
                    <div>
                      <p className="text-muted-foreground text-xs font-medium">
                        Original
                      </p>
                      <p className="text-sm">{suggestion.originalValue}</p>
                    </div>
                  )}

                  <div>
                    <p className="text-muted-foreground text-xs font-medium">
                      Suggested
                    </p>
                    <p className="rounded bg-blue-50 p-2 text-sm text-blue-900">
                      {suggestion.suggestedValue}
                    </p>
                  </div>

                  {suggestion.reasoning && (
                    <div>
                      <p className="text-muted-foreground text-xs font-medium">
                        Reasoning
                      </p>
                      <p className="text-sm">{suggestion.reasoning}</p>
                    </div>
                  )}

                  <div className="flex justify-end gap-2">
                    <SuggestionActions
                      suggestionId={suggestion.id}
                      status={suggestion.status}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </LayoutContent>
    </Layout>
  );
}
