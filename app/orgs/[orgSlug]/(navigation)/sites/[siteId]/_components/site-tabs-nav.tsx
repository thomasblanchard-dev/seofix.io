"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Typography } from "@/components/nowts/typography";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";

type SiteTabsNavProps = {
  siteName: string;
};

export function SiteTabsNav({ siteName }: SiteTabsNavProps) {
  const params = useParams();
  const pathname = usePathname();
  const orgSlug = params.orgSlug as string;
  const siteId = params.siteId as string;

  const baseUrl = `/orgs/${orgSlug}/sites/${siteId}`;

  const tabs = [
    { value: "overview", label: "Overview", href: baseUrl },
    { value: "audits", label: "Audits", href: `${baseUrl}/audits` },
    { value: "content", label: "Content", href: `${baseUrl}/content` },
    { value: "keywords", label: "Keywords", href: `${baseUrl}/keywords` },
    { value: "generate", label: "Generate", href: `${baseUrl}/generate` },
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
      <Typography variant="h2">{siteName}</Typography>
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
