import type { Prisma } from "@/generated/prisma";
import { prisma } from "@/lib/prisma";

const siteSelect = {
  id: true,
  url: true,
  name: true,
  createdAt: true,
  updatedAt: true,
  audits: {
    orderBy: { createdAt: "desc" as const },
    take: 1,
    select: {
      id: true,
      score: true,
      status: true,
      pagesScanned: true,
      completedAt: true,
    },
  },
  _count: {
    select: {
      audits: true,
      nicheAnalyses: true,
      generatedContent: true,
    },
  },
} satisfies Prisma.SiteSelect;

export const getSites = async (organizationId: string) => {
  return prisma.site.findMany({
    where: { organizationId },
    select: siteSelect,
    orderBy: { createdAt: "desc" },
  });
};

export type SiteWithLatestAudit = Prisma.PromiseReturnType<
  typeof getSites
>[number];
