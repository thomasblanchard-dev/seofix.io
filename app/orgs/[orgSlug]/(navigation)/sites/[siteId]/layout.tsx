import { BreadcrumbLabel } from "@/features/breadcrumb/breadcrumb-labels";
import { Layout, LayoutContent } from "@/features/page/layout";
import { getOrgPlanLimits } from "@/lib/auth/stripe/auth-plans";
import { getRequiredCurrentOrgCache } from "@/lib/react/cache";
import { getSite } from "@/query/site/get-site";
import { notFound } from "next/navigation";
import { SiteTabsNav } from "./_components/site-tabs-nav";

export default async function SiteLayout(
  props: LayoutProps<"/orgs/[orgSlug]/sites/[siteId]">,
) {
  const params = await props.params;
  const org = await getRequiredCurrentOrgCache();
  const site = await getSite(params.siteId, org.id);

  if (!site) {
    notFound();
  }

  return (
    <Layout size="lg">
      <BreadcrumbLabel segment={params.siteId} label={site.name} />
      <LayoutContent className="flex flex-col gap-4">
        <SiteTabsNav
          siteName={site.name}
          hasAiCredits={getOrgPlanLimits(org.subscription).aiCredits > 0}
        />
        {props.children}
      </LayoutContent>
    </Layout>
  );
}
