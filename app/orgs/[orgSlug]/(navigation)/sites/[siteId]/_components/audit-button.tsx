"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { resolveActionResult } from "@/lib/actions/actions-utils";
import { startAuditAction } from "@/features/sites/site.action";
import { toast } from "sonner";

type AuditButtonProps = {
  siteId: string;
};

export function AuditButton({ siteId }: AuditButtonProps) {
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: async () => {
      return resolveActionResult(startAuditAction({ siteId }));
    },
    onSuccess: () => {
      toast.success("Audit started successfully");
      router.refresh();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to start audit");
    },
  });

  return (
    <Button
      onClick={() => mutation.mutate()}
      disabled={mutation.isPending}
      variant="default"
      className="w-full"
    >
      <Play className="h-4 w-4" />
      Run Audit
    </Button>
  );
}
