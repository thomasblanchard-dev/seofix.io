import { upfetch } from "@/lib/up-fetch";
import { useQuery } from "@tanstack/react-query";

type ContentStatus = {
  id: string;
  status: string;
  type: string;
  title: string | null;
  slug: string | null;
  metaDescription: string | null;
  content: string | null;
  targetKeyword: string | null;
  wordCount: number | null;
  errorMessage: string | null;
};

export function useContentStatus(
  orgId: string,
  siteId: string,
  contentId: string,
  enabled = true,
) {
  return useQuery({
    queryKey: ["content-status", contentId],
    queryFn: async () =>
      upfetch<ContentStatus>(
        `/api/orgs/${orgId}/sites/${siteId}/content/${contentId}`,
      ),
    enabled,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status === "completed" || status === "failed") return false;
      return 3000;
    },
  });
}
