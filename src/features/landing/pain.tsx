"use client";

import { Typography } from "@/components/nowts/typography";
import { SectionLayout } from "./section-layout";

export const PainSection = () => {
  return (
    <SectionLayout
      variant="card"
      size="base"
      className="flex flex-col items-center justify-center gap-4"
    >
      <div className="flex w-full flex-col items-center gap-3 lg:gap-4 xl:gap-6">
        <Typography variant="h1">
          Your website is losing organic traffic...
        </Typography>
        <Typography variant="large">
          But you don't know what to fix or where to start
        </Typography>
        <div className="flex items-start gap-4 max-lg:flex-col">
          <div className="flex-1 rounded-lg bg-red-500/20 p-4 lg:p-6">
            <Typography variant="h3" className="text-red-500">
              Without SEOfix
            </Typography>
            <ul className="text-foreground/80 mt-4 ml-4 flex list-disc flex-col gap-2 text-lg">
              <li>Complex SEO tools overwhelm you with data</li>
              <li>Paying expensive agencies for audits</li>
              <li>No clear roadmap for what to fix first</li>
              <li>Ranking improvements take months or never happen</li>
            </ul>
          </div>
          <div className="flex-1 rounded-lg bg-green-500/20 p-4 lg:p-6">
            <Typography variant="h3" className="text-green-500">
              With SEOfix
            </Typography>
            <ul className="text-foreground/80 mt-4 ml-4 flex list-disc flex-col gap-2 text-lg">
              <li>Get a simple SEO health score instantly</li>
              <li>Prioritized, actionable fixes with clear impact</li>
              <li>AI-generated content ready to publish</li>
              <li>See ranking improvements in weeks, not months</li>
            </ul>
          </div>
        </div>
      </div>
    </SectionLayout>
  );
};
