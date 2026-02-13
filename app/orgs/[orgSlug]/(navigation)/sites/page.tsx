import {
  Layout,
  LayoutActions,
  LayoutContent,
  LayoutHeader,
  LayoutTitle,
} from "@/features/page/layout";
import { getRequiredCurrentOrgCache } from "@/lib/react/cache";
import { combineWithParentMetadata } from "@/lib/metadata";
import { getSites } from "@/query/site/get-sites";
import { Suspense } from "react";
import { SitesList } from "./_components/sites-list";
import { AddSiteDialog } from "./_components/add-site-dialog";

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

async function RoutePage(props: PageProps<"/orgs/[orgSlug]/sites">) {
  const params = await props.params;
  const org = await getRequiredCurrentOrgCache();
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
