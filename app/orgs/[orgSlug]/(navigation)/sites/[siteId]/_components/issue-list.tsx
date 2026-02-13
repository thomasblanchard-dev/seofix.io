import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AuditIssueItem } from "@/query/site/get-audit-detail";
import { IssueBadge } from "./issue-badge";

type IssueListProps = {
  issues: AuditIssueItem[];
  title?: string;
};

export function IssueList({ issues, title = "Issues" }: IssueListProps) {
  if (issues.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">No issues found.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">
          {title} ({issues.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {issues.map((issue) => (
          <div
            key={issue.id}
            className="flex flex-col gap-1 border-b pb-3 last:border-b-0 last:pb-0"
          >
            <div className="flex items-center gap-2">
              <IssueBadge severity={issue.severity} />
              <span className="text-muted-foreground text-xs capitalize">
                {issue.category}
              </span>
            </div>
            <p className="text-sm font-medium">{issue.message}</p>
            {issue.suggestion ? (
              <p className="text-muted-foreground text-xs">
                {issue.suggestion}
              </p>
            ) : null}
            {issue.auditPage ? (
              <p className="text-muted-foreground truncate text-xs">
                {issue.auditPage.url}
              </p>
            ) : null}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
