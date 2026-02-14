import { Typography } from "@/components/nowts/typography";
import { Layout, LayoutContent } from "@/features/page/layout";
import { SiteConfig } from "@/site-config";
import fs from "fs";
import type { Metadata } from "next";
import { MDXRemote } from "next-mdx-remote-client/rsc";
import path from "path";

const markdown = fs.readFileSync(
  path.join(process.cwd(), "content/legal/privacy.mdx"),
  "utf-8",
);

export const metadata: Metadata = {
  title: `${SiteConfig.title} - Privacy Policy`,
  description:
    "Privacy Policy for SEOFix - How we collect, use, and protect your data",
};

export default function page() {
  return (
    <div>
      <div className="bg-card flex w-full items-center justify-center p-8 lg:p-12">
        <Typography variant="h1">Privacy Policy</Typography>
      </div>
      <Layout>
        <LayoutContent className="typography m-auto mb-8">
          <MDXRemote source={markdown} />
        </LayoutContent>
      </Layout>
    </div>
  );
}
