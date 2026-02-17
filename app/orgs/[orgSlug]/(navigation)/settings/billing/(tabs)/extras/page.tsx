import { Typography } from "@/components/nowts/typography";
import { getExtraCredits } from "@/features/sites/usage-limits";
import { getAvailableExtraUsagePlans } from "@/lib/auth/stripe/extra-usage-plans";
import { prisma } from "@/lib/prisma";
import { getRequiredCurrentOrgCache } from "@/lib/react/cache";
import { Suspense } from "react";
import { ExtraCreditCard } from "./_components/extra-credit-card";
import { ExtraCreditsBalance } from "./_components/extra-credits-balance";
import { PurchaseHistory } from "./_components/purchase-history";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ExtrasPage />
    </Suspense>
  );
}

async function ExtrasPage() {
  const org = await getRequiredCurrentOrgCache({
    permissions: {
      subscription: ["manage"],
    },
  });

  const [extraCredits, purchases] = await Promise.all([
    getExtraCredits(org.id),
    prisma.extraCreditPurchase.findMany({
      where: { organizationId: org.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  const availablePlans = getAvailableExtraUsagePlans();
  const crawlPlans = availablePlans.filter((p) => p.type === "crawl_pages");
  const aiPlans = availablePlans.filter((p) => p.type === "ai_credits");

  return (
    <div className="flex flex-col gap-6">
      <ExtraCreditsBalance
        crawlPages={extraCredits.crawlPages}
        aiCredits={extraCredits.aiCredits}
      />

      <div className="flex flex-col gap-4">
        <div>
          <Typography variant="h3" className="font-semibold">
            Crawl Page Packs
          </Typography>
          <Typography variant="muted" className="mt-1">
            Extra pages never expire and are used after your plan limit
          </Typography>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {crawlPlans.map((plan) => (
            <ExtraCreditCard key={plan.id} plan={plan} />
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <Typography variant="h3" className="font-semibold">
            AI Credit Packs
          </Typography>
          <Typography variant="muted" className="mt-1">
            Extra credits never expire and are used after your plan limit
          </Typography>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {aiPlans.map((plan) => (
            <ExtraCreditCard key={plan.id} plan={plan} />
          ))}
        </div>
      </div>

      <PurchaseHistory purchases={purchases} />
    </div>
  );
}
