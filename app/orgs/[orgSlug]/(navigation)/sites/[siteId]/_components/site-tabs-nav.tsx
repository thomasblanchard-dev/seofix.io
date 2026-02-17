"use client";

import { Typography } from "@/components/nowts/typography";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { DeleteSiteButton } from "./delete-site-button";

type SiteTabsNavProps = {
  siteName: string;
  hasAiCredits: boolean;
};

export function SiteTabsNav({ siteName, hasAiCredits }: SiteTabsNavProps) {
  const params = useParams();
  const pathname = usePathname();
  const orgSlug = params.orgSlug as string;
  const siteId = params.siteId as string;

  const baseUrl = `/orgs/${orgSlug}/sites/${siteId}`;

  const tabs = [
    { value: "overview", label: "Overview", href: baseUrl },
    { value: "audits", label: "Audits", href: `${baseUrl}/audits` },
    ...(hasAiCredits
      ? [
          { value: "content", label: "Content", href: `${baseUrl}/content` },
          {
            value: "keywords",
            label: "Keywords",
            href: `${baseUrl}/keywords`,
          },
          {
            value: "generate",
            label: "Generate",
            href: `${baseUrl}/generate`,
          },
        ]
      : []),
  ];

  const getCurrentTab = () => {
    if (pathname === baseUrl) return "overview";
    if (pathname.includes("/audits")) return "audits";
    if (pathname.includes("/content")) return "content";
    if (pathname.includes("/keywords")) return "keywords";
    if (pathname.includes("/generate")) return "generate";
    return "overview";
  };

  const activeTab = getCurrentTab();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <Typography variant="h2">{siteName}</Typography>
        <DeleteSiteButton
          siteId={siteId}
          siteName={siteName}
          orgSlug={orgSlug}
        />
      </div>
      <Tabs value={activeTab}>
        <TabsList>
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} asChild>
              <Link href={tab.href}>{tab.label}</Link>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  );
}
