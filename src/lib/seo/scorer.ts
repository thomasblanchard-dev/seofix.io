import type { DetectedIssue, IssueCategory, IssueSeverity } from "./analyzer";

export type ScoreBreakdown = {
  technical: number;
  content: number;
  links: number;
  performance: number;
};

export type PrioritizedFix = {
  type: string;
  severity: IssueSeverity;
  category: IssueCategory;
  message: string;
  suggestion: string;
  impact: number;
  count: number;
};

export type ScoreResult = {
  total: number;
  breakdown: ScoreBreakdown;
  prioritizedFixes: PrioritizedFix[];
};

const CATEGORY_WEIGHTS: Record<IssueCategory, number> = {
  technical: 0.4,
  content: 0.3,
  links: 0.2,
  performance: 0.1,
};

const SEVERITY_DEDUCTIONS: Record<IssueSeverity, number> = {
  critical: 15,
  warning: 5,
  info: 1,
};

export function calculateScore(issues: DetectedIssue[]): ScoreResult {
  const categoryScores: ScoreBreakdown = {
    technical: 100,
    content: 100,
    links: 100,
    performance: 100,
  };

  // Group issues by type for prioritized fixes
  const issuesByType = new Map<
    string,
    { issue: DetectedIssue; count: number }
  >();

  for (const issue of issues) {
    const deduction = SEVERITY_DEDUCTIONS[issue.severity];
    const category = issue.category;
    categoryScores[category] = Math.max(
      0,
      categoryScores[category] - deduction,
    );

    const existing = issuesByType.get(issue.type);
    if (existing) {
      existing.count++;
    } else {
      issuesByType.set(issue.type, { issue, count: 1 });
    }
  }

  // Calculate weighted total
  const total = Math.round(
    Object.entries(categoryScores).reduce((sum, [category, score]) => {
      const weight = CATEGORY_WEIGHTS[category as IssueCategory];
      return sum + score * weight;
    }, 0),
  );

  // Build prioritized fixes sorted by impact
  const prioritizedFixes: PrioritizedFix[] = Array.from(issuesByType.values())
    .map(({ issue, count }) => ({
      type: issue.type,
      severity: issue.severity,
      category: issue.category,
      message: issue.message,
      suggestion: issue.suggestion,
      impact: SEVERITY_DEDUCTIONS[issue.severity] * count,
      count,
    }))
    .sort((a, b) => b.impact - a.impact);

  return {
    total: Math.max(0, Math.min(100, total)),
    breakdown: categoryScores,
    prioritizedFixes,
  };
}
