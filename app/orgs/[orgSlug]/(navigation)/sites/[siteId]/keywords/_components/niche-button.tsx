"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { resolveActionResult } from "@/lib/actions/actions-utils";
import { startNicheAnalysisAction } from "@/features/sites/site.action";
import { toast } from "sonner";

type NicheButtonProps = {
  siteId: string;
};

export function NicheButton({ siteId }: NicheButtonProps) {
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: async () => {
      return resolveActionResult(startNicheAnalysisAction({ siteId }));
    },
    onSuccess: () => {
      toast.success("Niche analysis started");
      router.refresh();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to start analysis");
    },
  });

  return (
    <Button
      onClick={() => mutation.mutate()}
      disabled={mutation.isPending}
      variant="default"
      size="sm"
    >
      <Play className="h-4 w-4" />
      Analyze Niche
    </Button>
  );
}
