import { Globe, BarChart3, Sparkles } from "lucide-react";
import { Typography } from "@/components/nowts/typography";
import { SectionLayout } from "./section-layout";

export const HowItWorksSection = () => {
  const steps = [
    {
      number: "1",
      icon: Globe,
      title: "Enter your URL",
      description:
        "Paste your website URL and our crawler scans every page in minutes.",
    },
    {
      number: "2",
      icon: BarChart3,
      title: "Get your SEO score",
      description:
        "See a clear health score with prioritized issues ranked by impact.",
    },
    {
      number: "3",
      icon: Sparkles,
      title: "Fix with AI",
      description:
        "Apply AI-generated fixes and optimized content with one click.",
    },
  ];

  return (
    <SectionLayout variant="card" size="base" id="how-it-works">
      <div className="flex flex-col items-center gap-12">
        <div className="flex flex-col items-center gap-4">
          <Typography variant="h2" className="text-center">
            Get results in 3 simple steps
          </Typography>
        </div>

        <div className="flex w-full flex-col gap-8 md:flex-row md:gap-8">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={idx}
                className="flex flex-1 flex-col items-center gap-4 text-center"
              >
                <div className="bg-primary text-primary-foreground flex h-10 w-10 items-center justify-center rounded-full text-lg font-bold">
                  {step.number}
                </div>
                <Icon className="text-primary h-8 w-8" />
                <Typography variant="h3">{step.title}</Typography>
                <Typography variant="muted">{step.description}</Typography>
                {idx < steps.length - 1 && (
                  <div className="bg-border hidden h-px w-full md:block" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </SectionLayout>
  );
};
