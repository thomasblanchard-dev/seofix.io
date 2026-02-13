import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  Layout,
  LayoutContent,
  LayoutHeader,
  LayoutTitle,
} from "@/features/page/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { combineWithParentMetadata } from "@/lib/metadata";
import { getRequiredCurrentOrgCache } from "@/lib/react/cache";
import { getAuditDetail } from "@/query/site/get-audit-detail";
import type { ScoreBreakdown as ScoreBreakdownType } from "@/lib/seo/scorer";
import { ScoreCircle } from "../../_components/score-circle";
import { ScoreBreakdown } from "../../_components/score-breakdown";
import { IssueList } from "../../_components/issue-list";

export const generateMetadata = combineWithParentMetadata({
  title: "Audit Details",
  description: "View detailed audit results and issues.",
});

export default function Page(
  props: PageProps<"/orgs/[orgSlug]/sites/[siteId]/audits/[auditId]">,
) {
  return (
    <Suspense fallback={null}>
      <RoutePage {...props} />
    </Suspense>
  );
}

async function RoutePage(
  props: PageProps<"/orgs/[orgSlug]/sites/[siteId]/audits/[auditId]">,
) {
  const params = await props.params;
  await getRequiredCurrentOrgCache();
  const audit = await getAuditDetail(params.auditId, params.siteId);

  if (!audit) {
    notFound();
  }

  const scoreBreakdown =
    audit.scoreBreakdown !== null
      ? (audit.scoreBreakdown as ScoreBreakdownType)
      : null;

  return (
    <Layout size="lg">
      <LayoutHeader>
        <LayoutTitle>Audit Results</LayoutTitle>
      </LayoutHeader>
      <LayoutContent className="flex flex-col gap-4 lg:gap-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:gap-6">
          <Card className="flex flex-col items-center justify-center gap-4 p-6">
            <ScoreCircle score={audit.score} size={140} />
            <div className="text-center text-sm">
              <p className="text-muted-foreground">Pages Scanned</p>
              <p className="font-semibold">{audit.pagesScanned}</p>
            </div>
          </Card>

          <div className="flex-1">
            {scoreBreakdown && <ScoreBreakdown breakdown={scoreBreakdown} />}
          </div>
        </div>

        <IssueList issues={audit.issues} title="All Issues" />

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Pages</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="px-4 py-2 text-left font-medium">URL</th>
                    <th className="px-4 py-2 text-left font-medium">Title</th>
                    <th className="px-4 py-2 text-right font-medium">
                      Word Count
                    </th>
                    <th className="px-4 py-2 text-right font-medium">Issues</th>
                  </tr>
                </thead>
                <tbody>
                  {audit.pages.map((page) => (
                    <tr key={page.id} className="border-b last:border-b-0">
                      <td className="px-4 py-2">
                        <a
                          href={page.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="truncate text-blue-600 hover:underline"
                        >
                          {page.url}
                        </a>
                      </td>
                      <td className="truncate px-4 py-2">
                        {page.title || "-"}
                      </td>
                      <td className="px-4 py-2 text-right">{page.wordCount}</td>
                      <td className="px-4 py-2 text-right">
                        {page._count.issues}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </LayoutContent>
    </Layout>
  );
}
