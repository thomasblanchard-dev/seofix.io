"use client";

import { useMutation } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { resolveActionResult } from "@/lib/actions/actions-utils";
import { updateSuggestionStatusAction } from "@/features/sites/site.action";
import { toast } from "sonner";

type SuggestionActionsProps = {
  suggestionId: string;
  status: string;
};

export function SuggestionActions({
  suggestionId,
  status,
}: SuggestionActionsProps) {
  const mutation = useMutation({
    mutationFn: async (newStatus: "accepted" | "rejected") => {
      return resolveActionResult(
        updateSuggestionStatusAction({ suggestionId, status: newStatus }),
      );
    },
    onSuccess: () => {
      toast.success("Suggestion updated");
      window.location.reload();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update suggestion");
    },
  });

  const isDisabled = status !== "pending" || mutation.isPending;

  return (
    <div className="flex gap-2">
      <Button
        size="sm"
        variant="outline"
        onClick={() => mutation.mutate("accepted")}
        disabled={isDisabled}
        title="Accept suggestion"
      >
        <Check className="h-4 w-4" />
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() => mutation.mutate("rejected")}
        disabled={isDisabled}
        title="Reject suggestion"
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
}
