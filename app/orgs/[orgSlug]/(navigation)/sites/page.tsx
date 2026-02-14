import {
  Layout,
  LayoutActions,
  LayoutContent,
  LayoutHeader,
  LayoutTitle,
} from "@/features/page/layout";
import { getPlanLimits } from "@/lib/auth/stripe/auth-plans";
import { combineWithParentMetadata } from "@/lib/metadata";
import { prisma } from "@/lib/prisma";
import { getRequiredCurrentOrgCache } from "@/lib/react/cache";
import { getSites } from "@/query/site/get-sites";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AddSiteDialog } from "./_components/add-site-dialog";
import { SitesList } from "./_components/sites-list";

export const generateMetadata = combineWithParentMetadata({
  title: "Sites",
  description: "Manage your websites and SEO audits.",
});

export default function Page(props: PageProps<"/orgs/[orgSlug]/sites">) {
  return (
    <Suspense fallback={null}>
      <RoutePage {...props} />
    </Suspense>
  );
}

const getDomainFromUrl = (url: string): string => {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
};

async function RoutePage(props: PageProps<"/orgs/[orgSlug]/sites">) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const org = await getRequiredCurrentOrgCache();

  // Auto-create site from landing page CTA URL param
  const urlParam =
    typeof searchParams.url === "string" ? searchParams.url : undefined;

  if (urlParam) {
    const limits = getPlanLimits(
      org.subscription?.plan,
      org.subscription?.overrideLimits as Record<string, number> | undefined,
    );

    const siteCount = await prisma.site.count({
      where: { organizationId: org.id },
    });

    if (siteCount < limits.projects) {
      // Check if site with this URL already exists
      const existingSite = await prisma.site.findFirst({
        where: { url: urlParam, organizationId: org.id },
        select: { id: true },
      });

      if (existingSite) {
        redirect(
          `/orgs/${params.orgSlug}/sites/${existingSite.id}?existing=true`,
        );
      }

      const site = await prisma.site.create({
        data: {
          url: urlParam,
          name: getDomainFromUrl(urlParam),
          organizationId: org.id,
        },
      });

      redirect(`/orgs/${params.orgSlug}/sites/${site.id}?created=true`);
    }
  }

  const sites = await getSites(org.id);

  return (
    <Layout size="lg">
      <LayoutHeader>
        <LayoutTitle>Sites</LayoutTitle>
      </LayoutHeader>
      <LayoutActions>
        <AddSiteDialog />
      </LayoutActions>
      <LayoutContent>
        <SitesList sites={sites} orgSlug={params.orgSlug} />
      </LayoutContent>
    </Layout>
  );
}
