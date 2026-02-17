"use client";

import { Typography } from "@/components/nowts/typography";
import { Card, CardContent } from "@/components/ui/card";
import type { ChartConfig } from "@/components/ui/chart";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Progress } from "@/components/ui/progress";
import { Search, Sparkles } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";

export type UsageMetric = {
  key: string;
  label: string;
  data: { date: string; usage: number }[];
  totalUsage: number;
  limit: number;
  extraBalance?: number;
};

type UsageChartProps = {
  metrics: UsageMetric[];
  billingPeriodStart: Date;
  billingPeriodEnd: Date;
};

const METRIC_ICONS: Record<string, React.ElementType> = {
  crawlPages: Search,
  aiCredits: Sparkles,
};

const chartConfig = {
  crawlPages: {
    label: "Crawled Pages",
    color: "var(--chart-1)",
  },
  aiCredits: {
    label: "AI Credits",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

export function UsageChart({
  metrics,
  billingPeriodStart,
  billingPeriodEnd,
}: UsageChartProps) {
  const formattedPeriod = `${billingPeriodStart.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })} - ${billingPeriodEnd.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;

  // Merge all metric data into a single array keyed by date
  const mergedData = metrics[0].data.map((entry, i) => {
    const row: Record<string, string | number> = { date: entry.date };
    for (const metric of metrics) {
      row[metric.key] = metric.data[i].usage;
    }
    return row;
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {metrics.map((metric) => {
          const Icon = METRIC_ICONS[metric.key];
          const effectiveLimit = metric.limit + (metric.extraBalance ?? 0);
          const usagePercentage = Math.min(
            100,
            effectiveLimit > 0 ? (metric.totalUsage / effectiveLimit) * 100 : 0,
          );
          const hasExtras = (metric.extraBalance ?? 0) > 0;

          return (
            <Card key={metric.key}>
              <CardContent className="flex flex-col gap-3 pt-6">
                <div className="flex items-center gap-2">
                  <Icon className="text-muted-foreground size-4" />
                  <Typography variant="small" className="font-medium">
                    {metric.label}
                  </Typography>
                </div>
                <div className="flex items-baseline gap-1">
                  <Typography variant="h2" className="font-bold">
                    {metric.totalUsage.toLocaleString()}
                  </Typography>
                  <Typography
                    variant="muted"
                    className="text-muted-foreground text-sm"
                  >
                    / {metric.limit.toLocaleString()} (plan)
                    {hasExtras &&
                      ` + ${(metric.extraBalance ?? 0).toLocaleString()} extra`}
                  </Typography>
                </div>
                <Progress value={usagePercentage} />
                <Typography variant="muted" className="text-xs">
                  {Math.round(usagePercentage)}% used
                </Typography>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 flex flex-col gap-1">
            <Typography variant="small" className="font-medium">
              Usage Over Time
            </Typography>
            <Typography variant="muted" className="text-xs">
              Billing period: {formattedPeriod}
            </Typography>
          </div>
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-[250px] w-full"
          >
            <BarChart
              accessibilityLayer
              data={mergedData}
              margin={{ left: 12, right: 12 }}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={(value) => {
                  const date = new Date(value);
                  return date.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  });
                }}
              />
              <ChartTooltip
                content={(props) => <ChartTooltipContent {...props} />}
              />
              <ChartLegend content={<ChartLegendContent />} />
              {metrics.map((metric) => (
                <Bar
                  key={metric.key}
                  dataKey={metric.key}
                  fill={`var(--color-${metric.key})`}
                  radius={[4, 4, 0, 0]}
                />
              ))}
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
