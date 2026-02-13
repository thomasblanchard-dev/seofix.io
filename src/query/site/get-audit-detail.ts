import type { Prisma } from "@/generated/prisma";
import { prisma } from "@/lib/prisma";

const auditDetailSelect = {
  id: true,
  siteId: true,
  status: true,
  score: true,
  scoreBreakdown: true,
  pagesScanned: true,
  pageLimit: true,
  errorMessage: true,
  startedAt: true,
  completedAt: true,
  createdAt: true,
  issues: {
    select: {
      id: true,
      type: true,
      severity: true,
      category: true,
      message: true,
      details: true,
      suggestion: true,
      auditPageId: true,
      auditPage: {
        select: {
          url: true,
        },
      },
    },
    orderBy: [{ severity: "asc" as const }, { category: "asc" as const }],
  },
  pages: {
    select: {
      id: true,
      url: true,
      statusCode: true,
      title: true,
      metaDescription: true,
      h1: true,
      wordCount: true,
      loadTimeMs: true,
      isIndexable: true,
      _count: {
        select: { issues: true, suggestions: true },
      },
    },
    orderBy: { url: "asc" as const },
  },
} satisfies Prisma.AuditSelect;

export const getAuditDetail = async (auditId: string, siteId: string) => {
  return prisma.audit.findFirst({
    where: { id: auditId, siteId },
    select: auditDetailSelect,
  });
};

export type AuditDetail = NonNullable<
  Prisma.PromiseReturnType<typeof getAuditDetail>
>;

export type AuditIssueItem = AuditDetail["issues"][number];
export type AuditPageItem = AuditDetail["pages"][number];
