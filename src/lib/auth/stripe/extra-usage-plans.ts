import type { ExtraCreditType } from "@/generated/prisma";
import { env } from "@/lib/env";

export type ExtraUsageType = ExtraCreditType;

export type ExtraUsagePlan = {
  id: string;
  type: ExtraUsageType;
  name: string;
  amount: number;
  price: number;
  currency: string;
  stripePriceId: string;
  description: string;
  isPopular?: boolean;
};

export const EXTRA_USAGE_PLANS: ExtraUsagePlan[] = [
  {
    id: "extra-crawl-200",
    type: "crawl_pages",
    name: "200 Crawl Pages",
    amount: 200,
    price: 5,
    currency: "USD",
    stripePriceId: env.STRIPE_EXTRA_CRAWL_200_PRICE_ID ?? "",
    description: "Add 200 extra crawl pages to your account",
  },
  {
    id: "extra-crawl-1000",
    type: "crawl_pages",
    name: "1,000 Crawl Pages",
    amount: 1000,
    price: 20,
    currency: "USD",
    stripePriceId: env.STRIPE_EXTRA_CRAWL_1000_PRICE_ID ?? "",
    description: "Add 1,000 extra crawl pages to your account",
    isPopular: true,
  },
  {
    id: "extra-crawl-5000",
    type: "crawl_pages",
    name: "5,000 Crawl Pages",
    amount: 5000,
    price: 80,
    currency: "USD",
    stripePriceId: env.STRIPE_EXTRA_CRAWL_5000_PRICE_ID ?? "",
    description: "Add 5,000 extra crawl pages to your account",
  },
  {
    id: "extra-ai-100",
    type: "ai_credits",
    name: "100 AI Credits",
    amount: 100,
    price: 10,
    currency: "USD",
    stripePriceId: env.STRIPE_EXTRA_AI_100_PRICE_ID ?? "",
    description: "Add 100 extra AI credits to your account",
  },
  {
    id: "extra-ai-500",
    type: "ai_credits",
    name: "500 AI Credits",
    amount: 500,
    price: 40,
    currency: "USD",
    stripePriceId: env.STRIPE_EXTRA_AI_500_PRICE_ID ?? "",
    description: "Add 500 extra AI credits to your account",
    isPopular: true,
  },
  {
    id: "extra-ai-2000",
    type: "ai_credits",
    name: "2,000 AI Credits",
    amount: 2000,
    price: 120,
    currency: "USD",
    stripePriceId: env.STRIPE_EXTRA_AI_2000_PRICE_ID ?? "",
    description: "Add 2,000 extra AI credits to your account",
  },
];

export function isExtraUsageEnabled(): boolean {
  return EXTRA_USAGE_PLANS.some((plan) => plan.stripePriceId !== "");
}

export function getAvailableExtraUsagePlans(): ExtraUsagePlan[] {
  return EXTRA_USAGE_PLANS.filter((plan) => plan.stripePriceId !== "");
}

export function getExtraUsagePlanById(id: string): ExtraUsagePlan | undefined {
  return EXTRA_USAGE_PLANS.find((plan) => plan.id === id);
}

export function getExtraUsagePlanByStripePriceId(
  priceId: string,
): ExtraUsagePlan | undefined {
  return EXTRA_USAGE_PLANS.find((plan) => plan.stripePriceId === priceId);
}
