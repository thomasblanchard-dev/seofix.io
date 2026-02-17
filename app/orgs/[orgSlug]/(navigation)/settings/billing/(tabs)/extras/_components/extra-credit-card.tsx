"use client";

import { Typography } from "@/components/nowts/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { purchaseExtraUsageAction } from "@/features/extra-usage/extra-usage.action";
import { resolveActionResult } from "@/lib/actions/actions-utils";
import type { ExtraUsagePlan } from "@/lib/auth/stripe/extra-usage-plans";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type ExtraCreditCardProps = {
  plan: ExtraUsagePlan;
};

export function ExtraCreditCard({ plan }: ExtraCreditCardProps) {
  const [isPending, setIsPending] = useState(false);
  const router = useRouter();

  const handlePurchase = async () => {
    setIsPending(true);
    try {
      const result = await resolveActionResult(
        purchaseExtraUsageAction({ planId: plan.id }),
      );
      if (result.url) {
        router.push(result.url);
      }
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Card
      className={cn(
        "flex flex-col",
        plan.isPopular && "border-primary shadow-md",
      )}
    >
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{plan.name}</CardTitle>
          {plan.isPopular && <Badge variant="default">Popular</Badge>}
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-2">
        <div className="flex items-baseline gap-1">
          <Typography variant="h2" className="font-bold">
            ${plan.price}
          </Typography>
          <Typography variant="muted" className="text-sm">
            one-time
          </Typography>
        </div>
        <Typography variant="muted" className="text-sm">
          {plan.description}
        </Typography>
      </CardContent>
      <CardFooter>
        <Button
          className="w-full"
          onClick={handlePurchase}
          disabled={isPending}
        >
          {isPending ? <Loader2 className="size-4 animate-spin" /> : "Buy Now"}
        </Button>
      </CardFooter>
    </Card>
  );
}
