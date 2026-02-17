import type { Subscription } from "@/generated/prisma";
import { logger } from "@/lib/logger";
import {
  GlobeIcon,
  HeadphonesIcon,
  Search,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";

const DEFAULT_LIMIT = {
  projects: 1,
  members: 3,
  crawlPages: 50,
  aiCredits: 0,
};

export type PlanLimit = typeof DEFAULT_LIMIT;

export type OverrideLimits = Partial<PlanLimit>;

type HookCtx = {
  req: Request;
  organizationId: string;
  stripeCustomerId: string;
  subscriptionId: string;
};

export type AppAuthPlan = {
  priceId?: string | undefined;
  lookupKey?: string | undefined;
  annualDiscountPriceId?: string | undefined;
  annualDiscountLookupKey?: string | undefined;
  name: string;
  limits?: Record<string, number> | undefined;
  group?: string;
  freeTrial?: {
    days: number;
    onTrialStart?: (subscription: Subscription, ctx: HookCtx) => Promise<void>;
    onTrialEnd?: (
      data: {
        subscription: Subscription;
      },
      ctx: HookCtx,
    ) => Promise<void>;
    onTrialExpired?: (
      subscription: Subscription,
      ctx: HookCtx,
    ) => Promise<void>;
  };
  onSubscriptionCanceled?: (
    subscription: Subscription,
    ctx: HookCtx,
  ) => Promise<void>;
} & {
  description: string;
  isPopular?: boolean;
  price: number;
  yearlyPrice?: number;
  currency: string;
  isHidden?: boolean;
  limits: PlanLimit;
};

export const AUTH_PLANS: AppAuthPlan[] = [
  {
    name: "free",
    description:
      "Perfect for individuals and small projects with essential features",
    limits: DEFAULT_LIMIT,
    price: 0,
    currency: "USD",
    yearlyPrice: 0,
  },
  {
    name: "pro",
    isPopular: true,
    description: "Ideal for growing teams with advanced collaboration needs",
    priceId: process.env.STRIPE_PRO_PLAN_ID ?? "",
    annualDiscountPriceId: process.env.STRIPE_PRO_YEARLY_PLAN_ID ?? "",
    limits: {
      projects: 5,
      members: 10,
      crawlPages: 500,
      aiCredits: 100,
    },
    freeTrial: {
      days: 14,
      onTrialStart: async (subscription) => {
        // Send a welcome email to the user
        logger.debug(`Welcome email sent to ${subscription}`);
      },
      onTrialExpired: async (subscription) => {
        // Handle trial expiration
        logger.debug(`Trial expired for ${subscription}`);
      },
      onTrialEnd: async (subscription) => {
        // Handle trial end
        logger.debug(`Trial ended for ${subscription}`);
      },
    },

    price: 49,
    yearlyPrice: 400,
    currency: "USD",
  },
  {
    name: "ultra",
    isPopular: false,
    description:
      "Enterprise-grade solution for large teams with complex requirements",
    priceId: process.env.STRIPE_ULTRA_PLAN_ID ?? "",
    annualDiscountPriceId: process.env.STRIPE_ULTRA_YEARLY_PLAN_ID ?? "",
    limits: {
      projects: 20,
      members: 100,
      crawlPages: 5000,
      aiCredits: 1000,
    },
    freeTrial: {
      days: 14,
    },
    price: 100,
    yearlyPrice: 1000,
    currency: "USD",
  },
];

// Limits transformation object
export const LIMITS_CONFIG: Record<
  keyof PlanLimit,
  {
    icon: React.ElementType;
    getLabel: (value: number) => string;
    description: string;
  }
> = {
  projects: {
    icon: GlobeIcon,
    getLabel: (value: number) => `${value} ${value === 1 ? "Site" : "Sites"}`,
    description: "Create and manage sites",
  },
  members: {
    icon: Users,
    getLabel: (value: number) =>
      `${value} Team ${value === 1 ? "Member" : "Members"}`,
    description: "Invite team members to collaborate",
  },
  crawlPages: {
    icon: Search,
    getLabel: (value: number) =>
      `${value} ${value === 1 ? "Page" : "Pages"} crawled / month`,
    description: "Maximum pages crawled per month",
  },
  aiCredits: {
    icon: Sparkles,
    getLabel: (value: number) =>
      `${value} AI ${value === 1 ? "Credit" : "Credits"} / month`,
    description: "AI-powered content suggestions and generation per month",
  },
};

// Additional features by plan
export const ADDITIONAL_FEATURES = {
  free: [],
  pro: [
    {
      icon: HeadphonesIcon,
      label: "Weekday Support",
      description: "Monday-Friday assistance",
    },
  ],
  ultra: [
    {
      icon: HeadphonesIcon,
      label: "Weekday Support",
      description: "Monday-Friday assistance",
    },
    {
      icon: Zap,
      label: "Priority Support",
      description: "Get help when you need it most",
    },
  ],
};

export const getPlanLimits = (
  plan = "free",
  overrideLimits?: OverrideLimits | null,
): PlanLimit => {
  const planLimits = AUTH_PLANS.find((p) => p.name === plan)?.limits;

  const baseLimits = planLimits ?? DEFAULT_LIMIT;

  if (!overrideLimits) {
    return baseLimits;
  }

  return {
    ...baseLimits,
    ...overrideLimits,
  };
};

export const getOrgPlanLimits = (
  subscription: { plan?: string; overrideLimits?: unknown } | null | undefined,
): PlanLimit => {
  return getPlanLimits(
    subscription?.plan,
    subscription?.overrideLimits as OverrideLimits | undefined,
  );
};

export const getPlanFeatures = (plan: AppAuthPlan): string[] => {
  const features: string[] = [
    ...Object.entries(plan.limits)
      .filter(([key, value]) => key in LIMITS_CONFIG && value > 0)
      .map(([key, value]) => {
        const limitConfig = LIMITS_CONFIG[key as keyof typeof LIMITS_CONFIG];
        return limitConfig.getLabel(value as number);
      }),
    ...ADDITIONAL_FEATURES[plan.name as keyof typeof ADDITIONAL_FEATURES].map(
      (f) => f.label,
    ),
  ];
  return features;
};
