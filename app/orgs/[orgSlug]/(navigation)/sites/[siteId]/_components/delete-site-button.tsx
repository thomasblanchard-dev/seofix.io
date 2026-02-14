"use client";

import { Button } from "@/components/ui/button";
import { useDeleteSite } from "@/features/sites/use-delete-site";
import { Trash2 } from "lucide-react";

type DeleteSiteButtonProps = {
  siteId: string;
  siteName: string;
  orgSlug: string;
};

export function DeleteSiteButton({
  siteId,
  siteName,
  orgSlug,
}: DeleteSiteButtonProps) {
  const { confirmDelete, isPending } = useDeleteSite({
    siteId,
    siteName,
    redirectUrl: `/orgs/${orgSlug}/sites`,
  });

  return (
    <Button
      variant="destructive"
      size="sm"
      onClick={confirmDelete}
      disabled={isPending}
    >
      <Trash2 className="size-4" />
      Delete
    </Button>
  );
}
