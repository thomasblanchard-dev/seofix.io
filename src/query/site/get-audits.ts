import type { Prisma } from "@/generated/prisma";
import { prisma } from "@/lib/prisma";

const auditListSelect = {
  id: true,
  status: true,
  score: true,
  pagesScanned: true,
  startedAt: true,
  completedAt: true,
  createdAt: true,
  _count: {
    select: {
      issues: true,
      pages: true,
    },
  },
} satisfies Prisma.AuditSelect;

export const getAudits = async (siteId: string) => {
  return prisma.audit.findMany({
    where: { siteId },
    select: auditListSelect,
    orderBy: { createdAt: "desc" },
  });
};

export type AuditListItem = Prisma.PromiseReturnType<typeof getAudits>[number];
