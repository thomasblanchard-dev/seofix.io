import { upfetch } from "@/lib/up-fetch";
import { useQuery } from "@tanstack/react-query";

type AuditStatus = {
  id: string;
  status: string;
  score: number | null;
  scoreBreakdown: unknown;
  pagesScanned: number;
  errorMessage: string | null;
  completedAt: string | null;
  _count: { issues: number; pages: number };
};

export function useAuditStatus(
  orgId: string,
  siteId: string,
  auditId: string,
  enabled = true,
) {
  return useQuery({
    queryKey: ["audit-status", auditId],
    queryFn: async () =>
      upfetch<AuditStatus>(
        `/api/orgs/${orgId}/sites/${siteId}/audits/${auditId}`,
      ),
    enabled,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status === "completed" || status === "failed") return false;
      return 3000;
    },
  });
}
