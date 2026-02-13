import { Badge } from "@/components/ui/badge";
import type { IssueSeverity } from "@/lib/seo/analyzer";

const SEVERITY_VARIANTS: Record<
  IssueSeverity,
  "destructive" | "secondary" | "outline"
> = {
  critical: "destructive",
  warning: "secondary",
  info: "outline",
};

type IssueBadgeProps = {
  severity: string;
};

export function IssueBadge({ severity }: IssueBadgeProps) {
  const variant =
    (severity as IssueSeverity) in SEVERITY_VARIANTS
      ? SEVERITY_VARIANTS[severity as IssueSeverity]
      : "outline";

  return (
    <Badge variant={variant} className="capitalize">
      {severity}
    </Badge>
  );
}
