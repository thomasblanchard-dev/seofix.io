"use server";

import { orgAction } from "@/lib/actions/safe-actions";
import { getExtraUsagePlanById } from "@/lib/auth/stripe/extra-usage-plans";
import { ActionError } from "@/lib/errors/action-error";
import { getServerUrl } from "@/lib/server-url";
import { stripe } from "@/lib/stripe";
import { z } from "zod";

export const purchaseExtraUsageAction = orgAction
  .metadata({
    permissions: {
      subscription: ["manage"],
    },
  })
  .inputSchema(
    z.object({
      planId: z.string(),
    }),
  )
  .action(async ({ parsedInput: { planId }, ctx: { org } }) => {
    const plan = getExtraUsagePlanById(planId);

    if (!plan) {
      throw new ActionError("Invalid extra usage plan.");
    }

    if (!org.stripeCustomerId) {
      throw new ActionError(
        "No billing account found. Please set up billing first.",
      );
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer: org.stripeCustomerId,
      line_items: [
        {
          price: plan.stripePriceId,
          quantity: 1,
        },
      ],
      metadata: {
        organizationId: org.id,
        extraUsagePlanId: plan.id,
        extraUsageType: plan.type,
        extraUsageAmount: String(plan.amount),
      },
      success_url: `${getServerUrl()}/orgs/${org.slug}/settings/billing/extras?success=true`,
      cancel_url: `${getServerUrl()}/orgs/${org.slug}/settings/billing/extras`,
    });

    if (!session.url) {
      throw new ActionError("Failed to create checkout session.");
    }

    return { url: session.url };
  });
