import { Skeleton } from "@/components/ui/skeleton";
import {
  Layout,
  LayoutContent,
  LayoutHeader,
  LayoutTitle,
} from "@/features/page/layout";
import { Suspense } from "react";
import InformationCards from "./information-cards";
import { QuickActions } from "./quick-actions";
import { RecentAudits } from "./recent-audits";
import { TopIssues } from "./top-issues";

export default function Page(props: PageProps<"/orgs/[orgSlug]">) {
  return (
    <Suspense fallback={null}>
      <RoutePage {...props} />
    </Suspense>
  );
}

async function RoutePage(props: PageProps<"/orgs/[orgSlug]">) {
  const params = await props.params;

  return (
    <Layout size="lg">
      <LayoutHeader>
        <LayoutTitle>Dashboard</LayoutTitle>
      </LayoutHeader>
      <LayoutContent className="flex flex-col gap-4 lg:gap-8">
        <InformationCards />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-8">
          <Suspense fallback={<Skeleton className="h-64 w-full rounded-lg" />}>
            <RecentAudits orgSlug={params.orgSlug} />
          </Suspense>
          <Suspense fallback={<Skeleton className="h-64 w-full rounded-lg" />}>
            <TopIssues />
          </Suspense>
        </div>
        <Suspense fallback={null}>
          <QuickActions orgSlug={params.orgSlug} />
        </Suspense>
      </LayoutContent>
    </Layout>
  );
}
