import { Card } from "@/components/ui/card";
import { Typography } from "@/components/nowts/typography";
import { SectionLayout } from "./section-layout";

const testimonials = [
  {
    id: 1,
    text: "SEOfix identified critical technical SEO issues on my site that I didn't even know existed. The automated fixes saved me weeks of work.",
    name: "Sarah",
    role: "SaaS Founder",
    avatar: "https://i.pravatar.cc/150?img=1",
  },
  {
    id: 2,
    text: "Finally, a tool that breaks down SEO into actionable steps. The AI-generated content recommendations are spot-on.",
    name: "Marcus",
    role: "Agency Owner",
    avatar: "https://i.pravatar.cc/150?img=2",
  },
  {
    id: 3,
    text: "SEOfix's crawler found everything and gave me a clear roadmap to fix them. My site health score jumped from 32 to 87.",
    name: "Elena",
    role: "E-commerce Manager",
    avatar: "https://i.pravatar.cc/150?img=3",
  },
  {
    id: 4,
    text: "We manage sites for multiple clients. SEOfix's batch auditing feature saves us hours every week.",
    name: "Tom Wilson",
    role: "Agency Director",
    avatar: "https://i.pravatar.cc/150?img=4",
  },
  {
    id: 5,
    text: "The SEO score feature is brilliant. Simple enough for our team to understand, but detailed enough to identify real problems.",
    name: "Rachel Kim",
    role: "Marketing Manager",
    avatar: "https://i.pravatar.cc/150?img=5",
  },
  {
    id: 6,
    text: "Within 5 minutes, SEOfix had audited my entire website and given me a prioritized action plan.",
    name: "Nina Patel",
    role: "Freelancer",
    avatar: "https://i.pravatar.cc/150?img=6",
  },
];

export function TestimonialsSection() {
  return (
    <SectionLayout>
      <div className="flex flex-col gap-12">
        <div className="flex flex-col gap-2">
          <Typography as="h2" variant="h2">
            Trusted by founders and agencies
          </Typography>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((testimonial) => (
            <Card
              key={testimonial.id}
              className="flex flex-col justify-between p-6"
            >
              <Typography variant="p" className="mb-6">
                {testimonial.text}
              </Typography>

              <div className="flex items-center gap-3">
                <img
                  src={testimonial.avatar}
                  alt={testimonial.name}
                  className="h-10 w-10 rounded-full"
                />
                <div>
                  <Typography variant="large" className="leading-tight">
                    {testimonial.name}
                  </Typography>
                  <Typography variant="muted">{testimonial.role}</Typography>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </SectionLayout>
  );
}
