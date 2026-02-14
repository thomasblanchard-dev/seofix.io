import { Clock, DollarSign, HelpCircle } from "lucide-react";
import { Typography } from "@/components/nowts/typography";
import { Card } from "@/components/ui/card";
import { SectionLayout } from "./section-layout";

export const PainSection = () => {
  const painPoints = [
    {
      icon: Clock,
      title: "Wasting hours on complex tools",
      description:
        "Traditional SEO tools overwhelm you with data and jargon. You spend more time learning the tool than fixing your site.",
    },
    {
      icon: DollarSign,
      title: "Paying agencies thousands per month",
      description:
        "SEO agencies charge premium rates for audits you could automate. Most small businesses can't justify the cost.",
    },
    {
      icon: HelpCircle,
      title: "No idea what to fix first",
      description:
        "Even when you find issues, there's no clear priority. You waste effort on changes that barely move the needle.",
    },
  ];

  return (
    <SectionLayout
      variant="transparent"
      size="base"
      className="flex flex-col items-center justify-center gap-12"
    >
      <div className="flex w-full flex-col items-center gap-4">
        <Typography variant="h2" className="text-center">
          SEO shouldn't be this hard
        </Typography>
      </div>

      <div className="grid w-full gap-6 md:grid-cols-3">
        {painPoints.map((point, idx) => {
          const Icon = point.icon;
          return (
            <Card key={idx} className="flex flex-col items-start gap-4 p-6">
              <Icon className="text-primary h-8 w-8" />
              <Typography variant="h3">{point.title}</Typography>
              <Typography variant="muted">{point.description}</Typography>
            </Card>
          );
        })}
      </div>

      <div className="flex justify-center pt-4">
        <Typography variant="lead" className="text-center">
          There's a better way.
        </Typography>
      </div>
    </SectionLayout>
  );
};
