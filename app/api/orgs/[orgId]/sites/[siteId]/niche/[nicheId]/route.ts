import { orgRoute } from "@/lib/zod-route";
import { prisma } from "@/lib/prisma";
import { ZodRouteError } from "@/lib/errors/zod-route-error";
import { z } from "zod";

export const GET = orgRoute
  .params(
    z.object({
      orgId: z.string(),
      siteId: z.string(),
      nicheId: z.string(),
    }),
  )
  .handler(async (_req, { params, ctx }) => {
    const analysis = await prisma.nicheAnalysis.findFirst({
      where: {
        id: params.nicheId,
        siteId: params.siteId,
        site: { organizationId: ctx.organization.id },
      },
      select: {
        id: true,
        status: true,
        niche: true,
        subNiches: true,
        confidence: true,
        keywords: true,
        topics: true,
        competitors: true,
        summary: true,
        errorMessage: true,
      },
    });

    if (!analysis) {
      throw new ZodRouteError("Niche analysis not found", 404);
    }

    return analysis;
  });
