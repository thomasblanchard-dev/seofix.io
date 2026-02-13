import type { Prisma } from "@/generated/prisma";
import { prisma } from "@/lib/prisma";

const siteDetailSelect = {
  id: true,
  url: true,
  name: true,
  organizationId: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      audits: true,
      nicheAnalyses: true,
      generatedContent: true,
    },
  },
} satisfies Prisma.SiteSelect;

export const getSite = async (siteId: string, organizationId: string) => {
  return prisma.site.findFirst({
    where: { id: siteId, organizationId },
    select: siteDetailSelect,
  });
};

export type SiteDetail = NonNullable<Prisma.PromiseReturnType<typeof getSite>>;
