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
import { GenerateForm } from "./_components/generate-form";

export const generateMetadata = combineWithParentMetadata({
  title: "Generate Content",
  description: "Generate AI-powered content for your website",
});

export default function Page(
  props: PageProps<"/orgs/[orgSlug]/sites/[siteId]/generate">,
) {
  return (
    <Suspense fallback={null}>
      <RoutePage {...props} />
    </Suspense>
  );
}

async function RoutePage(
  props: PageProps<"/orgs/[orgSlug]/sites/[siteId]/generate">,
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

  const content = await prisma.generatedContent.findMany({
    where: { siteId: params.siteId, site: { organizationId: org.id } },
    orderBy: { createdAt: "desc" },
  });

  const getContentTypeLabel = (type: string): string => {
    const labels: Record<string, string> = {
      blog_post: "Blog Post",
      landing_page: "Landing Page",
    };
    return labels[type] ?? type;
  };

  const getStatusColor = (
    status: string,
  ): "default" | "secondary" | "destructive" | "outline" => {
    const colorMap: Record<
      string,
      "default" | "secondary" | "destructive" | "outline"
    > = {
      pending: "outline",
      generating: "secondary",
      completed: "default",
      failed: "destructive",
    };
    return colorMap[status] ?? "outline";
  };

  return (
    <Layout size="lg">
      <LayoutHeader>
        <LayoutTitle>Generate Content</LayoutTitle>
      </LayoutHeader>
      <LayoutContent className="flex flex-col gap-6 lg:grid lg:grid-cols-3 lg:gap-6">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">New Content</CardTitle>
            </CardHeader>
            <CardContent>
              <GenerateForm siteId={params.siteId} />
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          {content.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <p className="text-muted-foreground">
                  No generated content yet. Create one using the form.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="flex flex-col gap-4">
              {content.map((item) => (
                <Card key={item.id}>
                  <CardHeader>
                    <div className="flex flex-col gap-3">
                      <div className="flex items-start justify-between">
                        <h3 className="font-semibold">
                          {item.title ?? "Untitled"}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">
                          {getContentTypeLabel(item.type)}
                        </Badge>
                        <Badge variant={getStatusColor(item.status)}>
                          {item.status}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-4">
                    {item.targetKeyword && (
                      <div>
                        <p className="text-muted-foreground text-xs font-medium">
                          Target Keyword
                        </p>
                        <p className="text-sm">{item.targetKeyword}</p>
                      </div>
                    )}

                    {item.wordCount && (
                      <div>
                        <p className="text-muted-foreground text-xs font-medium">
                          Word Count
                        </p>
                        <p className="text-sm">{item.wordCount}</p>
                      </div>
                    )}

                    {item.status === "pending" ||
                    item.status === "generating" ? (
                      <div className="text-muted-foreground text-sm">
                        Generating...
                      </div>
                    ) : item.content ? (
                      <div>
                        <p className="text-muted-foreground text-xs font-medium">
                          Preview
                        </p>
                        <p className="text-muted-foreground line-clamp-3 text-sm">
                          {item.content.substring(0, 200)}
                          {item.content.length > 200 ? "..." : ""}
                        </p>
                      </div>
                    ) : null}

                    {item.errorMessage && (
                      <div className="rounded bg-red-50 p-2 text-sm text-red-900">
                        {item.errorMessage}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </LayoutContent>
    </Layout>
  );
}
