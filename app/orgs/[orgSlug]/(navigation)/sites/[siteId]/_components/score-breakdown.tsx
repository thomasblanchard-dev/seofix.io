import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ScoreBreakdown as ScoreBreakdownType } from "@/lib/seo/scorer";

type ScoreBreakdownProps = {
  breakdown: ScoreBreakdownType;
};

function getBarColor(score: number) {
  if (score >= 80) return "bg-green-600";
  if (score >= 50) return "bg-yellow-600";
  return "bg-red-600";
}

const CATEGORY_LABELS: Record<keyof ScoreBreakdownType, string> = {
  technical: "Technical",
  content: "Content",
  links: "Links",
  performance: "Performance",
};

export function ScoreBreakdown({ breakdown }: ScoreBreakdownProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">Score Breakdown</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {(
          Object.entries(CATEGORY_LABELS) as [
            keyof ScoreBreakdownType,
            string,
          ][]
        ).map(([key, label]) => {
          const score = breakdown[key];
          return (
            <div key={key} className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-sm">
                <span>{label}</span>
                <span className="font-medium">{score}/100</span>
              </div>
              <div className="bg-muted h-2 w-full rounded-full">
                <div
                  className={`h-2 rounded-full ${getBarColor(score)}`}
                  style={{ width: `${score}%` }}
                />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
