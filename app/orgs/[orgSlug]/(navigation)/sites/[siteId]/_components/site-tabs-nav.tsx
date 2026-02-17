"use client";

import { Typography } from "@/components/nowts/typography";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDeleteSite } from "@/features/sites/use-delete-site";
import { MoreVertical, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";

type SiteTabsNavProps = {
  siteName: string;
  hasAiCredits: boolean;
};

export function SiteTabsNav({ siteName, hasAiCredits }: SiteTabsNavProps) {
  const params = useParams();
  const pathname = usePathname();
  const orgSlug = params.orgSlug as string;
  const siteId = params.siteId as string;

  const { confirmDelete } = useDeleteSite({
    siteId,
    siteName,
    redirectUrl: `/orgs/${orgSlug}/sites`,
  });

  // Hide on audit detail pages (e.g. /audits/abc123)
  const auditsPath = `/orgs/${orgSlug}/sites/${siteId}/audits/`;
  if (pathname.startsWith(auditsPath)) {
    return null;
  }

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
      <div className="flex items-center gap-2">
        <Typography variant="h2">{siteName}</Typography>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="size-8 shrink-0">
              <MoreVertical className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              variant="destructive"
              onClick={() => confirmDelete()}
            >
              <Trash2 className="size-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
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
