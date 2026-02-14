"use client";

import { dialogManager } from "@/features/dialog-manager/dialog-manager";
import { resolveActionResult } from "@/lib/actions/actions-utils";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteSiteAction } from "./site.action";

type UseDeleteSiteOptions = {
  siteId: string;
  siteName: string;
  /** If provided, navigates to this URL after delete. Otherwise just refreshes. */
  redirectUrl?: string;
};

export function useDeleteSite({
  siteId,
  siteName,
  redirectUrl,
}: UseDeleteSiteOptions) {
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: async () => {
      return resolveActionResult(deleteSiteAction({ id: siteId }));
    },
    onSuccess: () => {
      toast.success(`"${siteName}" has been deleted.`);
      if (redirectUrl) {
        router.push(redirectUrl);
      }
      router.refresh();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const confirmDelete = () => {
    dialogManager.confirm({
      title: "Delete Site",
      description: `Are you sure you want to delete "${siteName}"? All audits and data for this site will be permanently removed.`,
      action: {
        label: "Delete",
        variant: "destructive",
        onClick: async () => {
          await mutation.mutateAsync();
        },
      },
    });
  };

  return { confirmDelete, isPending: mutation.isPending };
}
