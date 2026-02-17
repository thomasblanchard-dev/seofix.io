import { Typography } from "@/components/nowts/typography";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Sparkles } from "lucide-react";

type ExtraCreditsBalanceProps = {
  crawlPages: number;
  aiCredits: number;
};

export function ExtraCreditsBalance({
  crawlPages,
  aiCredits,
}: ExtraCreditsBalanceProps) {
  const items = [
    {
      label: "Crawl Pages",
      value: crawlPages,
      icon: Search,
    },
    {
      label: "AI Credits",
      value: aiCredits,
      icon: Sparkles,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Extra Credits Balance</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center gap-3">
                <div className="bg-muted flex size-10 items-center justify-center rounded-lg">
                  <Icon className="text-muted-foreground size-5" />
                </div>
                <div>
                  <Typography variant="small" className="text-muted-foreground">
                    {item.label}
                  </Typography>
                  <Typography variant="h3" className="font-bold">
                    {item.value.toLocaleString()}
                  </Typography>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
