"use client";

import { LoadingButton } from "@/features/form/submit-button";
import { upgradeOrgAction } from "@/features/plans/plans.action";
import { resolveActionResult } from "@/lib/actions/actions-utils";
import { useMutation } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { openStripePortalAction } from "../../../billing.action";

type PlanCardActionProps = {
  label: string;
  variant?: "default" | "outline" | "secondary";
  planName: string;
  hasSubscription: boolean;
};

export function PlanCardAction({
  label,
  variant = "default",
  planName,
  hasSubscription,
}: PlanCardActionProps) {
  const params = useParams();
  const orgSlug = params.orgSlug as string;
  const billingUrl = `/orgs/${orgSlug}/settings/billing`;

  const mutation = useMutation({
    mutationFn: async () => {
      if (hasSubscription) {
        return resolveActionResult(openStripePortalAction());
      }

      return resolveActionResult(
        upgradeOrgAction({
          plan: planName,
          annual: false,
          successUrl: `${billingUrl}/success`,
          cancelUrl: `${billingUrl}/plan`,
        }),
      );
    },
    onSuccess: (result) => {
      if (result.url) {
        window.location.href = result.url;
      }
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return (
    <LoadingButton
      onClick={() => mutation.mutate()}
      loading={mutation.isPending}
      variant={variant}
      className="w-full"
    >
      {label}
    </LoadingButton>
  );
}
