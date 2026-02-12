import { EmailFormSection } from "@/features/email/email-form-section";
import { BentoGridSection } from "@/features/landing/bento-section";
import { CTASectionCard } from "@/features/landing/cta/cta-card-section";
import { CTAImageSection } from "@/features/landing/cta/cta-image-section";
import { CtaSection } from "@/features/landing/cta/cta-section";
import { FAQSection } from "@/features/landing/faq-section";
import { FeaturesSection } from "@/features/landing/feature-section";
import { Hero } from "@/features/landing/hero";
import { LandingHeader } from "@/features/landing/landing-header";
import { PainSection } from "@/features/landing/pain";
import { ReviewGrid } from "@/features/landing/review/review-grid";
import { ReviewSingle } from "@/features/landing/review/review-single";
import { ReviewTriple } from "@/features/landing/review/review-triple";
import { SectionDivider } from "@/features/landing/section-divider";
import { StatsSection } from "@/features/landing/stats-section";
import { Footer } from "@/features/layout/footer";
import { Pricing } from "@/features/plans/pricing-section";
import Image from "next/image";

export default function HomePage() {
  return (
    <div className="bg-background text-foreground relative flex h-fit flex-col">
      <div className="mt-16"></div>

      <LandingHeader />

      <Hero />

      <StatsSection />

      <BentoGridSection />

      <PainSection />

      <SectionDivider />

      <ReviewTriple
        reviews={[
          {
            image: "https://i.pravatar.cc/300?u=a1",
            name: "Sarah",
            review: `SEOfix **identified critical technical SEO issues on my site** that I didn't even know existed. **The automated fixes saved me weeks of work**, and my traffic increased by 45% within two months.`,
            role: "SaaS Founder",
          },
          {
            image: "https://i.pravatar.cc/300?u=a2",
            name: "Marcus",
            review: `Finally, a tool that breaks down SEO into actionable steps. **The AI-generated content recommendations are spot-on**, and I've already improved my keyword rankings significantly.`,
            role: "Agency Owner",
          },
          {
            image: "https://i.pravatar.cc/300?u=a3",
            name: "Elena",
            review: `I was struggling with orphan pages and broken links. **SEOfix's crawler found everything and gave me a clear roadmap to fix them.** My site health score jumped from 32 to 87.`,
            role: "E-commerce Manager",
          },
        ]}
      />

      <SectionDivider />

      <ReviewSingle
        image="https://i.pravatar.cc/300?u=5"
        name="David Chen"
        review={`SEOfix **completely changed how I approach SEO**. Instead of hiring an expensive agency, I now get professional-grade audits, prioritized fixes, and AI-generated content in minutes. **My rankings improved in weeks, not months.**`}
        role="Small Business Owner"
        compagnyImage="https://1000logos.net/wp-content/uploads/2017/03/McDonalds-Logo-2003.png"
        key={1}
      />

      <FeaturesSection
        features={[
          {
            badge: "Audit",
            title: "Complete Website Crawler",
            description:
              "Automatically scan your entire website to detect technical SEO issues including broken links, missing meta tags, orphan pages, sitemap problems, and performance bottlenecks.",
            component: (
              <Image
                src="/images/placeholder1.gif"
                alt=""
                width={200}
                height={100}
                className="h-auto w-full object-cover"
                unoptimized
              />
            ),
          },
          {
            badge: "Score",
            title: "SEO Health Score",
            description:
              "Get a simple, intuitive score showing your website's SEO health. See exactly what's broken, prioritized by impact, so you know what to fix first.",
            component: (
              <Image
                src="/images/placeholder1.gif"
                alt=""
                width={200}
                height={100}
                className="h-auto w-full object-cover"
              />
            ),
          },
          {
            badge: "Content",
            title: "AI-Generated Optimized Content",
            description:
              "Get AI-powered title suggestions, meta descriptions, and on-page content improvements tailored to your target keywords. No technical SEO knowledge required.",
            component: (
              <Image
                src="/images/placeholder1.gif"
                alt=""
                width={200}
                height={100}
                className="h-auto w-full object-cover"
                unoptimized
              />
            ),
          },
          {
            badge: "Growth",
            title: "Smart Content Generation",
            description:
              "Automatic niche detection, keyword recommendations, and AI-generated blog posts and pages designed to drive organic traffic and improve your rankings.",
            component: (
              <Image
                src="/images/placeholder1.gif"
                alt=""
                width={200}
                height={100}
                className="h-auto w-full object-cover"
                unoptimized
              />
            ),
          },
        ]}
      />

      <CTAImageSection />

      <CTASectionCard />

      <CtaSection />

      <Pricing />

      <FAQSection
        faq={[
          {
            question: "What is SEOfix?",
            answer:
              "SEOfix is an intelligent SEO automation platform that audits your website, detects technical SEO issues, and generates AI-powered fixes and optimized content—all without requiring technical expertise. We help founders, small businesses, and agencies improve their search rankings and organic traffic effortlessly.",
          },
          {
            question: "How does the website crawler work?",
            answer:
              "Our crawler automatically scans your entire website and analyzes every page for SEO issues like broken links, missing meta tags, orphan pages, XML sitemap problems, robots.txt issues, and performance metrics. Results are delivered instantly with a clear prioritized action list.",
          },
          {
            question: "What SEO issues can SEOfix detect?",
            answer:
              "SEOfix detects a comprehensive range of issues: broken internal and external links, missing or duplicate meta titles and descriptions, orphan pages, XML sitemap errors, robots.txt misconfigurations, page load performance problems, missing header tags, canonical tag issues, and more.",
          },
          {
            question: "How does AI content generation help with SEO?",
            answer:
              "Our AI analyzes your site and target keywords to automatically generate optimized page titles, meta descriptions, and on-page content improvements. We also generate blog posts and new pages targeted at relevant keywords to drive organic traffic. All suggestions are ready to implement immediately.",
          },
          {
            question: "Do I need technical knowledge to use SEOfix?",
            answer:
              "Not at all. SEOfix is designed for non-technical users. We break down complex SEO into a simple health score, clear fixes with explanations, and actionable recommendations. Implementation is straightforward—no coding required.",
          },
          {
            question: "How often is my website audited?",
            answer:
              "Depending on your plan, SEOfix can continuously monitor your website and perform regular audits. You'll receive notifications when new issues are detected, allowing you to stay on top of your SEO health.",
          },
          {
            question: "What results can I expect?",
            answer:
              "Results vary by site, but our users typically see improvements in search rankings within 4-8 weeks after implementing recommended fixes. Many report 30-50% increases in organic traffic within 3 months. The more consistently you implement fixes, the faster you'll see results.",
          },
        ]}
      />

      <SectionDivider />

      <ReviewGrid
        reviews={[
          {
            image: "https://i.pravatar.cc/300?u=b1",
            name: "Jessica Rodriguez",
            review:
              "As a startup founder, I had no budget for expensive SEO agencies. SEOfix gave me professional-grade audits and content recommendations. My organic traffic tripled in 3 months.",
            role: "Startup Founder",
          },
          {
            image: "https://i.pravatar.cc/300?u=b2",
            name: "Tom Wilson",
            review:
              "We manage sites for multiple clients. SEOfix's batch auditing feature saves us hours. The detailed reports are easy to share with clients, and they love the transparency.",
            role: "Agency Director",
          },
          {
            image: "https://i.pravatar.cc/300?u=b3",
            name: "Rachel Kim",
            review:
              "The SEO score feature is brilliant. It's simple enough for our team to understand, but detailed enough to identify real problems. We've already fixed 47 issues.",
            role: "Marketing Manager",
          },
          {
            image: "https://i.pravatar.cc/300?u=b4",
            name: "Michael Peters",
            review:
              "I built my e-commerce site myself and had no idea about SEO best practices. SEOfix's recommendations were easy to implement, and my product pages now rank for 150+ keywords.",
            role: "E-commerce Owner",
          },
          {
            image: "https://i.pravatar.cc/300?u=b5",
            name: "Lisa Okonkwo",
            review:
              "The AI-generated blog post ideas are exactly what I needed. They're contextually relevant, keyword-optimized, and I can publish them within hours instead of days.",
            role: "Content Strategist",
          },
          {
            image: "https://i.pravatar.cc/300?u=b6",
            name: "James Chen",
            review:
              "SEOfix identified 156 broken links on my site that I had no way of finding manually. The crawler saved me so much time, and my site health score improved dramatically.",
            role: "Web Developer",
          },
          {
            image: "https://i.pravatar.cc/300?u=b7",
            name: "Angela Smith",
            review:
              "I've been in digital marketing for years, and I'm impressed by how SEOfix simplifies technical SEO. It's a game-changer for businesses that want results without complexity.",
            role: "Digital Strategist",
          },
          {
            image: "https://i.pravatar.cc/300?u=b8",
            name: "David Torres",
            review:
              "The niche detection feature identified opportunities I completely missed. Now I'm ranking for high-intent keywords and seeing real revenue improvements.",
            role: "SaaS Founder",
          },
          {
            image: "https://i.pravatar.cc/300?u=b9",
            name: "Nina Patel",
            review:
              "Setup was incredibly easy. Within 5 minutes, SEOfix had audited my entire website and given me a prioritized action plan. The best $99 I've spent on SEO.",
            role: "Freelancer",
          },
          {
            image: "https://i.pravatar.cc/300?u=b10",
            name: "Chris Williams",
            review:
              "Customer support is exceptional. They helped me understand why each issue matters and how to fix it. This isn't just a tool—it's like having an SEO consultant on tap.",
            role: "Business Owner",
          },
        ]}
      />

      <EmailFormSection />

      <SectionDivider />

      <Footer />
    </div>
  );
}
