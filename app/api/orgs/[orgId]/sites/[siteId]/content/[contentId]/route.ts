import { orgRoute } from "@/lib/zod-route";
import { prisma } from "@/lib/prisma";
import { ZodRouteError } from "@/lib/errors/zod-route-error";
import { z } from "zod";

export const GET = orgRoute
  .params(
    z.object({
      orgId: z.string(),
      siteId: z.string(),
      contentId: z.string(),
    }),
  )
  .handler(async (_req, { params, ctx }) => {
    const content = await prisma.generatedContent.findFirst({
      where: {
        id: params.contentId,
        siteId: params.siteId,
        site: { organizationId: ctx.organization.id },
      },
      select: {
        id: true,
        status: true,
        type: true,
        title: true,
        slug: true,
        metaDescription: true,
        content: true,
        targetKeyword: true,
        wordCount: true,
        errorMessage: true,
      },
    });

    if (!content) {
      throw new ZodRouteError("Content not found", 404);
    }

    return content;
  });
