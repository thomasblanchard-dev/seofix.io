"use client";

import { BentoGrid, BentoGridItem } from "@/components/nowts/bentoo";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  BarChart3,
  Check,
  Globe,
  Search,
  Sparkles,
} from "lucide-react";
import type { Variants } from "motion/react";
import { motion } from "motion/react";
import { SectionLayout } from "./section-layout";

export function BentoGridSection() {
  return (
    <SectionLayout id="features">
      <BentoGrid className="mx-auto max-w-4xl md:auto-rows-[20rem]">
        {items.map((item, i) => (
          <BentoGridItem
            key={i}
            title={item.title}
            description={item.description}
            header={item.header}
            className={cn("[&>p:text-lg]", item.className)}
            icon={item.icon}
          />
        ))}
      </BentoGrid>
    </SectionLayout>
  );
}

const pages = [
  { url: "/", status: "ok", issues: 0 },
  { url: "/about", status: "ok", issues: 1 },
  { url: "/blog", status: "warn", issues: 3 },
  { url: "/pricing", status: "ok", issues: 0 },
  { url: "/contact", status: "error", issues: 2 },
  { url: "/blog/seo-tips", status: "ok", issues: 1 },
];

const WebsiteCrawler = () => {
  const rowVariants: Variants = {
    initial: { opacity: 0.6 },
    animate: { opacity: 1 },
  };

  const checkVariants: Variants = {
    initial: { scale: 0 },
    animate: { scale: 1 },
  };

  return (
    <motion.div
      initial="initial"
      whileHover="animate"
      className="border-border flex h-full flex-col gap-0 overflow-hidden rounded-lg border"
    >
      <div className="border-border bg-muted/50 flex items-center gap-2 border-b px-3 py-1.5">
        <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
        <span className="text-muted-foreground text-[10px] font-medium">
          Crawling 24 pages...
        </span>
      </div>
      {pages.map((page, i) => (
        <motion.div
          key={i}
          variants={rowVariants}
          transition={{ delay: i * 0.05 }}
          className="border-border/50 flex items-center justify-between border-b px-3 py-1.5 last:border-b-0"
        >
          <span className="text-muted-foreground font-mono text-xs">
            {page.url}
          </span>
          <div className="flex items-center gap-2">
            {page.issues > 0 && (
              <span
                className={cn(
                  "text-[10px]",
                  page.status === "error"
                    ? "text-red-400"
                    : page.status === "warn"
                      ? "text-amber-400"
                      : "text-muted-foreground",
                )}
              >
                {page.issues} issue{page.issues > 1 ? "s" : ""}
              </span>
            )}
            <motion.div
              variants={checkVariants}
              transition={{ delay: i * 0.08 }}
            >
              <Check
                className={cn(
                  "h-3 w-3",
                  page.status === "error"
                    ? "text-red-400"
                    : page.status === "warn"
                      ? "text-amber-400"
                      : "text-green-400",
                )}
              />
            </motion.div>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
};

const SEOHealthScore = () => {
  const categories = [
    { label: "Technical", score: 92, color: "bg-green-500" },
    { label: "Content", score: 78, color: "bg-amber-500" },
    { label: "Links", score: 95, color: "bg-green-500" },
    { label: "Performance", score: 83, color: "bg-amber-500" },
  ];

  const barVariants: Variants = {
    initial: { width: "0%" },
    animate: { width: "100%" },
  };

  return (
    <motion.div
      initial="initial"
      whileInView="animate"
      viewport={{ once: false, amount: 0.5 }}
      className="flex h-full flex-col items-center justify-center gap-3"
    >
      <div className="text-primary text-5xl font-bold">87</div>
      <div className="text-muted-foreground text-xs">/100</div>
      <div className="mt-1 flex w-full flex-col gap-2 px-2">
        {categories.map((cat, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="text-muted-foreground w-20 text-right text-[10px]">
              {cat.label}
            </span>
            <div className="bg-muted h-1.5 flex-1 overflow-hidden rounded-full">
              <motion.div
                variants={barVariants}
                transition={{ duration: 0.8, delay: i * 0.15 }}
                className={cn("h-full rounded-full", cat.color)}
                style={{ maxWidth: `${cat.score}%` }}
              />
            </div>
            <span className="text-muted-foreground w-6 text-[10px]">
              {cat.score}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

const issuesList = [
  {
    severity: "Critical",
    color: "bg-red-500/15 text-red-500 border-red-500/20",
    text: "Missing meta description on 5 pages",
  },
  {
    severity: "Critical",
    color: "bg-red-500/15 text-red-500 border-red-500/20",
    text: "3 broken internal links detected",
  },
  {
    severity: "Warning",
    color: "bg-amber-500/15 text-amber-500 border-amber-500/20",
    text: "Images missing alt attributes",
  },
  {
    severity: "Info",
    color: "bg-blue-500/15 text-blue-500 border-blue-500/20",
    text: "Consider adding Open Graph tags",
  },
];

const IssueDetection = () => {
  return (
    <div className="flex h-full flex-col gap-2">
      {issuesList.map((issue, i) => (
        <div
          key={i}
          className="border-border/50 bg-muted/30 flex items-start gap-2 rounded-md border px-2.5 py-1.5"
        >
          <Badge
            variant="outline"
            className={cn("shrink-0 px-1.5 py-0 text-[10px]", issue.color)}
          >
            {issue.severity}
          </Badge>
          <span className="text-muted-foreground text-[11px] leading-tight">
            {issue.text}
          </span>
        </div>
      ))}
    </div>
  );
};

const AIContentGeneration = () => {
  return (
    <div className="flex h-full flex-col gap-2">
      <div className="border-border bg-muted/30 rounded-md border p-2.5 opacity-50">
        <div className="text-muted-foreground mb-1 text-[10px] font-medium tracking-wider uppercase">
          Current title
        </div>
        <div className="text-muted-foreground text-xs line-through">
          My Awesome Website - Home Page
        </div>
        <div className="text-muted-foreground mt-1.5 mb-1 text-[10px] font-medium tracking-wider uppercase">
          Current description
        </div>
        <div className="text-muted-foreground text-xs line-through">
          Welcome to our website. We do stuff.
        </div>
      </div>
      <div className="rounded-md border border-green-500/30 bg-green-500/5 p-2.5">
        <div className="mb-1 flex items-center gap-1">
          <Sparkles className="h-2.5 w-2.5 text-green-500" />
          <span className="text-[10px] font-medium tracking-wider text-green-500 uppercase">
            AI optimized
          </span>
        </div>
        <div className="text-xs font-medium text-green-400">
          Professional Web Solutions | Expert Services & Results
        </div>
        <div className="mt-1.5 text-[10px] text-green-400/70">
          Transform your online presence with proven strategies. Get measurable
          results with our expert team. Free consultation available.
        </div>
      </div>
    </div>
  );
};

const keywordsList = [
  { word: "seo audit tool", volume: "2.4K", difficulty: "Low" },
  { word: "website analyzer", volume: "1.8K", difficulty: "Low" },
  { word: "fix seo issues", volume: "1.2K", difficulty: "Med" },
  { word: "seo score checker", volume: "3.1K", difficulty: "Low" },
  { word: "broken link checker", volume: "2.1K", difficulty: "Med" },
  { word: "rank tracking", volume: "4.2K", difficulty: "High" },
];

const KeywordRecommendations = () => {
  const rowVariants: Variants = {
    initial: { opacity: 0.5 },
    animate: { opacity: 1 },
  };

  return (
    <motion.div
      initial="initial"
      whileHover="animate"
      className="border-border flex h-full flex-col gap-0 overflow-hidden rounded-lg border"
    >
      <div className="border-border bg-muted/50 grid grid-cols-3 gap-2 border-b px-3 py-1.5">
        <span className="text-muted-foreground text-[10px] font-medium">
          Keyword
        </span>
        <span className="text-muted-foreground text-center text-[10px] font-medium">
          Volume
        </span>
        <span className="text-muted-foreground text-right text-[10px] font-medium">
          Difficulty
        </span>
      </div>
      {keywordsList.map((kw, i) => (
        <motion.div
          key={i}
          variants={rowVariants}
          transition={{ delay: i * 0.04 }}
          className="border-border/50 grid grid-cols-3 gap-2 border-b px-3 py-1.5 last:border-b-0"
        >
          <span className="text-foreground/80 text-xs">{kw.word}</span>
          <span className="text-muted-foreground text-center text-xs">
            {kw.volume}
          </span>
          <div className="flex justify-end">
            <Badge
              variant="outline"
              className={cn(
                "px-1.5 py-0 text-[10px]",
                kw.difficulty === "Low"
                  ? "border-green-500/30 text-green-500"
                  : kw.difficulty === "Med"
                    ? "border-amber-500/30 text-amber-500"
                    : "border-red-500/30 text-red-500",
              )}
            >
              {kw.difficulty}
            </Badge>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
};

const items = [
  {
    title: "Website Crawler",
    description: "Automatically scan your entire site for technical SEO issues",
    header: <WebsiteCrawler />,
    className: "md:col-span-2",
    icon: <Globe size={20} />,
  },
  {
    title: "SEO Health Score",
    description: "Get a clear score showing exactly where you stand",
    header: <SEOHealthScore />,
    className: "md:col-span-1",
    icon: <BarChart3 size={20} />,
  },
  {
    title: "Issue Detection",
    description: "Prioritized issues ranked by impact on your rankings",
    header: <IssueDetection />,
    className: "md:col-span-1",
    icon: <AlertTriangle size={20} />,
  },
  {
    title: "AI Content Generation",
    description: "Get optimized titles and meta descriptions instantly",
    header: <AIContentGeneration />,
    className: "md:col-span-2",
    icon: <Sparkles size={20} />,
  },
  {
    title: "Keyword Recommendations",
    description: "Discover high-impact keywords tailored to your niche",
    header: <KeywordRecommendations />,
    className: "md:col-span-3",
    icon: <Search size={20} />,
  },
];
