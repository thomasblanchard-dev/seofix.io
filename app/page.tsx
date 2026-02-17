import { BentoGridSection } from "@/features/landing/bento-section";
import { CTASectionCard } from "@/features/landing/cta/cta-card-section";
import { FAQSection } from "@/features/landing/faq-section";
import { Hero } from "@/features/landing/hero";
import { HowItWorksSection } from "@/features/landing/how-it-works";
import { LandingHeader } from "@/features/landing/landing-header";
import { PainSection } from "@/features/landing/pain";
import { SectionDivider } from "@/features/landing/section-divider";
import { TestimonialsSection } from "@/features/landing/testimonials-section";
import { Footer } from "@/features/layout/footer";
import { Pricing } from "@/features/plans/pricing-section";

export default function HomePage() {
  return (
    <div className="bg-background text-foreground relative flex h-fit flex-col">
      <div className="mt-16"></div>

      <LandingHeader />

      <Hero />

      <PainSection />

      <HowItWorksSection />

      <SectionDivider />

      <BentoGridSection />

      <SectionDivider />

      <TestimonialsSection />

      <Pricing />

      <FAQSection
        faq={[
          {
            question: "What is SEOfix?",
            answer:
              "SEOfix is an AI-powered SEO platform that audits your website, detects technical issues, and generates optimized fixes and content — all without requiring technical expertise.",
          },
          {
            question: "Do I need technical knowledge to use SEOfix?",
            answer:
              "Not at all. SEOfix breaks down complex SEO into a simple health score, clear fixes with explanations, and actionable recommendations. No coding required.",
          },
          {
            question: "How does the website crawler work?",
            answer:
              "Our crawler automatically scans your entire website and analyzes every page for SEO issues like broken links, missing meta tags, orphan pages, sitemap problems, and performance bottlenecks. Results are delivered instantly with a prioritized action list.",
          },
          {
            question: "How does AI content generation help with SEO?",
            answer:
              "Our AI analyzes your site and target keywords to generate optimized page titles, meta descriptions, and content improvements. We also generate blog posts targeted at relevant keywords to drive organic traffic.",
          },
          {
            question: "What results can I expect?",
            answer:
              "Results vary by site, but users typically see improvements in search rankings within 4-8 weeks after implementing recommended fixes. Many report 30-50% increases in organic traffic within 3 months.",
          },
          {
            question: "What if I run out of credits?",
            answer:
              "No worries! If you reach your monthly plan limit for crawl pages or AI credits, you can purchase one-time extra credit packs directly from your billing settings. Extra credits never expire and are used only after your plan allowance is consumed.",
          },
        ]}
      />

      <SectionDivider />

      <CTASectionCard />

      <Footer />
    </div>
  );
}
