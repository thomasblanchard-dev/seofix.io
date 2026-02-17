import {
  EXTRA_USAGE_PLANS,
  getExtraUsagePlanById,
  getExtraUsagePlanByStripePriceId,
} from "@/lib/auth/stripe/extra-usage-plans";
import { describe, expect, it } from "vitest";

describe("extra-usage-plans", () => {
  describe("EXTRA_USAGE_PLANS", () => {
    it("should have 6 plans", () => {
      expect(EXTRA_USAGE_PLANS).toHaveLength(6);
    });

    it("should have 3 crawl_pages plans and 3 ai_credits plans", () => {
      const crawlPlans = EXTRA_USAGE_PLANS.filter(
        (p) => p.type === "crawl_pages",
      );
      const aiPlans = EXTRA_USAGE_PLANS.filter((p) => p.type === "ai_credits");
      expect(crawlPlans).toHaveLength(3);
      expect(aiPlans).toHaveLength(3);
    });

    it("should have unique ids", () => {
      const ids = EXTRA_USAGE_PLANS.map((p) => p.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it("should have positive prices and amounts", () => {
      for (const plan of EXTRA_USAGE_PLANS) {
        expect(plan.price).toBeGreaterThan(0);
        expect(plan.amount).toBeGreaterThan(0);
      }
    });
  });

  describe("getExtraUsagePlanById", () => {
    it("should return plan for valid id", () => {
      const plan = getExtraUsagePlanById("extra-crawl-200");
      expect(plan).toBeDefined();
      expect(plan?.amount).toBe(200);
      expect(plan?.type).toBe("crawl_pages");
    });

    it("should return undefined for invalid id", () => {
      const plan = getExtraUsagePlanById("nonexistent");
      expect(plan).toBeUndefined();
    });
  });

  describe("getExtraUsagePlanByStripePriceId", () => {
    it("should return plan for valid stripe price id", () => {
      const targetPlan = EXTRA_USAGE_PLANS[0];
      if (targetPlan.stripePriceId) {
        const plan = getExtraUsagePlanByStripePriceId(targetPlan.stripePriceId);
        expect(plan).toBeDefined();
        expect(plan?.id).toBe(targetPlan.id);
      }
    });

    it("should return undefined for invalid stripe price id", () => {
      const plan = getExtraUsagePlanByStripePriceId("price_nonexistent");
      expect(plan).toBeUndefined();
    });
  });
});
