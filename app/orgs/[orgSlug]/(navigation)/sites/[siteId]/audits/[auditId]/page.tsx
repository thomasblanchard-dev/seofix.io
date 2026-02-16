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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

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
            <Table className="w-full text-sm">
              <TableHeader>
                <TableRow>
                  <TableHead className="px-4 py-2 text-left font-medium">URL</TableHead>
                  <TableHead className="px-4 py-2 text-left font-medium">Title</TableHead>
                  <TableHead className="px-4 py-2 text-right font-medium">
                    Word Count
                  </TableHead>
                  <TableHead className="px-4 py-2 text-right font-medium">Issues</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {audit.pages.map((page) => (
                  <TableRow key={page.id}>
                    <TableCell className="px-4 py-2">
                      <a
                        href={page.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="truncate text-blue-600 hover:underline"
                      >
                        {page.url}
                      </a>
                    </TableCell>
                    <TableCell className="truncate">
                      {page.title || "-"}
                    </TableCell>
                    <TableCell className="text-right">{page.wordCount}</TableCell>
                    <TableCell className="text-right">
                      {page._count.issues}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </LayoutContent>
    </Layout>
  );
}
