import { orgRoute } from "@/lib/zod-route";
import { prisma } from "@/lib/prisma";
import { ZodRouteError } from "@/lib/errors/zod-route-error";
import { z } from "zod";

export const GET = orgRoute
  .params(
    z.object({
      orgId: z.string(),
      siteId: z.string(),
      auditId: z.string(),
    }),
  )
  .handler(async (_req, { params, ctx }) => {
    const audit = await prisma.audit.findFirst({
      where: {
        id: params.auditId,
        siteId: params.siteId,
        site: { organizationId: ctx.organization.id },
      },
      select: {
        id: true,
        status: true,
        score: true,
        scoreBreakdown: true,
        pagesScanned: true,
        errorMessage: true,
        completedAt: true,
        _count: { select: { issues: true, pages: true } },
      },
    });

    if (!audit) {
      throw new ZodRouteError("Audit not found", 404);
    }

    return audit;
  });
