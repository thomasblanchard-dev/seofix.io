import { upfetch } from "@/lib/up-fetch";
import { useQuery } from "@tanstack/react-query";

type NicheStatus = {
  id: string;
  status: string;
  niche: string | null;
  subNiches: unknown;
  confidence: number | null;
  keywords: unknown;
  topics: unknown;
  competitors: unknown;
  summary: string | null;
  errorMessage: string | null;
};

export function useNicheStatus(
  orgId: string,
  siteId: string,
  nicheId: string,
  enabled = true,
) {
  return useQuery({
    queryKey: ["niche-status", nicheId],
    queryFn: async () =>
      upfetch<NicheStatus>(
        `/api/orgs/${orgId}/sites/${siteId}/niche/${nicheId}`,
      ),
    enabled,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status === "completed" || status === "failed") return false;
      return 3000;
    },
  });
}
