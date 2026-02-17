import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CurrentOrgPayload } from "@/lib/organizations/get-org";

const mockPrisma = vi.hoisted(() => ({
  organizationExtraCredits: {
    findUnique: vi.fn(),
    update: vi.fn(),
  },
  organizationUsage: {
    upsert: vi.fn(),
  },
  subscription: {
    findFirst: vi.fn(),
  },
}));

vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

vi.mock("@/lib/dayjs", () => ({
  dayjs: () => ({
    startOf: () => ({
      toDate: () => new Date("2026-02-01"),
      add: () => ({
        toDate: () => new Date("2026-03-01"),
      }),
    }),
  }),
}));

import {
  assertAiCreditsLimit,
  assertCrawlPagesLimit,
  checkAiCreditsAvailable,
  decrementExtraCredits,
  getExtraCredits,
} from "@/features/sites/usage-limits";

const makeOrg = (
  overrides: Partial<CurrentOrgPayload> = {},
): CurrentOrgPayload =>
  ({
    id: "org-1",
    slug: "test-org",
    name: "Test Org",
    stripeCustomerId: "cus_123",
    subscription: {
      plan: "pro",
      periodStart: new Date("2026-02-01"),
      periodEnd: new Date("2026-03-01"),
      overrideLimits: null,
      limits: { projects: 5, members: 10, crawlPages: 500, aiCredits: 100 },
    },
    ...overrides,
  }) as unknown as CurrentOrgPayload;

describe("usage-limits extra credits", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getExtraCredits", () => {
    it("should return zeros when no extra credits record exists", async () => {
      mockPrisma.organizationExtraCredits.findUnique.mockResolvedValue(null);

      const result = await getExtraCredits("org-1");
      expect(result).toEqual({ crawlPages: 0, aiCredits: 0 });
    });

    it("should return actual values when record exists", async () => {
      mockPrisma.organizationExtraCredits.findUnique.mockResolvedValue({
        crawlPages: 200,
        aiCredits: 50,
      });

      const result = await getExtraCredits("org-1");
      expect(result).toEqual({ crawlPages: 200, aiCredits: 50 });
    });
  });

  describe("decrementExtraCredits", () => {
    it("should do nothing when no extra credits record exists", async () => {
      mockPrisma.organizationExtraCredits.findUnique.mockResolvedValue(null);

      await decrementExtraCredits("org-1", "crawl_pages", 10);
      expect(mockPrisma.organizationExtraCredits.update).not.toHaveBeenCalled();
    });

    it("should decrement crawl pages by the requested amount", async () => {
      mockPrisma.organizationExtraCredits.findUnique.mockResolvedValue({
        crawlPages: 200,
        aiCredits: 50,
      });

      await decrementExtraCredits("org-1", "crawl_pages", 100);
      expect(mockPrisma.organizationExtraCredits.update).toHaveBeenCalledWith({
        where: { organizationId: "org-1" },
        data: { crawlPages: { decrement: 100 } },
      });
    });

    it("should decrement ai credits by the requested amount", async () => {
      mockPrisma.organizationExtraCredits.findUnique.mockResolvedValue({
        crawlPages: 0,
        aiCredits: 50,
      });

      await decrementExtraCredits("org-1", "ai_credits", 1);
      expect(mockPrisma.organizationExtraCredits.update).toHaveBeenCalledWith({
        where: { organizationId: "org-1" },
        data: { aiCredits: { decrement: 1 } },
      });
    });

    it("should cap decrement at current balance (floor at 0)", async () => {
      mockPrisma.organizationExtraCredits.findUnique.mockResolvedValue({
        crawlPages: 5,
        aiCredits: 0,
      });

      await decrementExtraCredits("org-1", "crawl_pages", 100);
      expect(mockPrisma.organizationExtraCredits.update).toHaveBeenCalledWith({
        where: { organizationId: "org-1" },
        data: { crawlPages: { decrement: 5 } },
      });
    });

    it("should not update when balance is 0", async () => {
      mockPrisma.organizationExtraCredits.findUnique.mockResolvedValue({
        crawlPages: 0,
        aiCredits: 0,
      });

      await decrementExtraCredits("org-1", "crawl_pages", 10);
      expect(mockPrisma.organizationExtraCredits.update).not.toHaveBeenCalled();
    });
  });

  describe("assertCrawlPagesLimit", () => {
    it("should return plan remaining when plan limit not reached and no extras", async () => {
      mockPrisma.organizationUsage.upsert.mockResolvedValue({
        crawlPages: 300,
        aiCredits: 0,
      });
      mockPrisma.organizationExtraCredits.findUnique.mockResolvedValue(null);

      const org = makeOrg();
      const result = await assertCrawlPagesLimit(org);

      expect(result.remainingPages).toBe(200);
      expect(result.remainingPlanPages).toBe(200);
    });

    it("should combine plan + extra credits into remainingPages", async () => {
      mockPrisma.organizationUsage.upsert.mockResolvedValue({
        crawlPages: 450,
        aiCredits: 0,
      });
      mockPrisma.organizationExtraCredits.findUnique.mockResolvedValue({
        crawlPages: 100,
        aiCredits: 0,
      });

      const org = makeOrg();
      const result = await assertCrawlPagesLimit(org);

      // 50 plan remaining + 100 extra = 150 total
      expect(result.remainingPages).toBe(150);
      expect(result.remainingPlanPages).toBe(50);
    });

    it("should return only extra credits when plan fully exhausted", async () => {
      mockPrisma.organizationUsage.upsert.mockResolvedValue({
        crawlPages: 500,
        aiCredits: 0,
      });
      mockPrisma.organizationExtraCredits.findUnique.mockResolvedValue({
        crawlPages: 200,
        aiCredits: 0,
      });

      const org = makeOrg();
      const result = await assertCrawlPagesLimit(org);

      expect(result.remainingPages).toBe(200);
      expect(result.remainingPlanPages).toBe(0);
    });

    it("should throw when plan limit reached and no extra credits", async () => {
      mockPrisma.organizationUsage.upsert.mockResolvedValue({
        crawlPages: 500,
        aiCredits: 0,
      });
      mockPrisma.organizationExtraCredits.findUnique.mockResolvedValue(null);

      const org = makeOrg();
      await expect(assertCrawlPagesLimit(org)).rejects.toThrow(
        /reached your monthly limit/,
      );
    });
  });

  describe("assertAiCreditsLimit", () => {
    it("should return useExtraCredits=false when plan limit not reached", async () => {
      mockPrisma.organizationUsage.upsert.mockResolvedValue({
        crawlPages: 0,
        aiCredits: 50,
      });
      mockPrisma.organizationExtraCredits.findUnique.mockResolvedValue(null);

      const org = makeOrg();
      const result = await assertAiCreditsLimit(org);

      expect(result.useExtraCredits).toBe(false);
    });

    it("should return useExtraCredits=true when plan limit reached and extras available", async () => {
      mockPrisma.organizationUsage.upsert.mockResolvedValue({
        crawlPages: 0,
        aiCredits: 100,
      });
      mockPrisma.organizationExtraCredits.findUnique.mockResolvedValue({
        crawlPages: 0,
        aiCredits: 50,
      });

      const org = makeOrg();
      const result = await assertAiCreditsLimit(org);

      expect(result.useExtraCredits).toBe(true);
    });

    it("should throw when plan limit reached and no extra credits", async () => {
      mockPrisma.organizationUsage.upsert.mockResolvedValue({
        crawlPages: 0,
        aiCredits: 100,
      });
      mockPrisma.organizationExtraCredits.findUnique.mockResolvedValue(null);

      const org = makeOrg();
      await expect(assertAiCreditsLimit(org)).rejects.toThrow(
        /reached your monthly limit/,
      );
    });
  });

  describe("checkAiCreditsAvailable", () => {
    it("should return billing period when plan credits available", async () => {
      mockPrisma.subscription.findFirst.mockResolvedValue({
        plan: "pro",
        periodStart: new Date("2026-02-01"),
        periodEnd: new Date("2026-03-01"),
        overrideLimits: null,
      });
      mockPrisma.organizationUsage.upsert.mockResolvedValue({
        crawlPages: 0,
        aiCredits: 50,
      });

      const result = await checkAiCreditsAvailable("org-1");
      expect(result).not.toBeNull();
      expect(result?.useExtraCredits).toBe(false);
    });

    it("should return with useExtraCredits=true when plan exhausted but extras available", async () => {
      mockPrisma.subscription.findFirst.mockResolvedValue({
        plan: "pro",
        periodStart: new Date("2026-02-01"),
        periodEnd: new Date("2026-03-01"),
        overrideLimits: null,
      });
      mockPrisma.organizationUsage.upsert.mockResolvedValue({
        crawlPages: 0,
        aiCredits: 100,
      });
      mockPrisma.organizationExtraCredits.findUnique.mockResolvedValue({
        crawlPages: 0,
        aiCredits: 25,
      });

      const result = await checkAiCreditsAvailable("org-1");
      expect(result).not.toBeNull();
      expect(result?.useExtraCredits).toBe(true);
    });

    it("should return null when both plan and extras exhausted", async () => {
      mockPrisma.subscription.findFirst.mockResolvedValue({
        plan: "pro",
        periodStart: new Date("2026-02-01"),
        periodEnd: new Date("2026-03-01"),
        overrideLimits: null,
      });
      mockPrisma.organizationUsage.upsert.mockResolvedValue({
        crawlPages: 0,
        aiCredits: 100,
      });
      mockPrisma.organizationExtraCredits.findUnique.mockResolvedValue(null);

      const result = await checkAiCreditsAvailable("org-1");
      expect(result).toBeNull();
    });
  });
});
