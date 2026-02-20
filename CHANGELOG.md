# Changelog

## 2026-02-20

FEATURE: Add Railway bucket file adapter with S3-compatible storage support
FIX: Use upgradeOrgAction (Stripe Checkout) instead of customer portal redirect for users without a subscription on the plan page
FIX: Redirect landing page pricing cards to org billing plan page with auto-upgrade via query params
FEATURE: Add RootOrgProvider to hydrate org store globally for logged-in users outside org routes

## 2026-02-19

FIX: Fix e2e SEO features tests by adding real Stripe pro subscription for test org and fixing incorrect heading assertions

## 2026-02-17

FEATURE: Add extra credits FAQ entry to landing page
FIX: Hide site title and tabs on audit detail page
REFACTOR: Replace delete button with 3-dot dropdown menu on site detail page
FIX: Remove AI Credits from Free tier, rename limits to "/ month", hide zero-value limits from plan cards, and gate AI tabs/pages behind AI credits
FIX: Scale ScoreCircle font size and stroke width proportionally to size prop to fix broken display at small sizes
FEATURE: Add Extra Usage one-time purchase credit packs for crawl pages and AI credits

## 2026-02-16

FIX: Trigger AI suggestions job automatically after audit crawl completes
FEATURE: Add OrganizationUsage table with monthly usage limit enforcement for crawl pages and AI credits
FEATURE: Rework billing usage page to show AI Credits and Crawled Pages with real database queries, progress bars, and tabbed charts
FIX: Add bg-grid-color CSS variable for both light mode (subtle black) and dark mode (subtle white)

## 2026-02-14

FEATURE: Add site quick action on dashboard now opens the add site dialog directly instead of navigating away
CHORE: Remove docs and blog posts pages, content, feature files, and all navigation references
FIX: Sort changelog entries by version (descending) when dates are equal so latest version appears first
FIX: Remove duplicate site title on detail page - move delete button to shared tab header
FEATURE: Redirect to site detail page after adding a site from the dialog
FEATURE: Add delete site with confirm dialog - delete button on site detail page, dropdown context menu on site cards in listing, reusable useDeleteSite hook
FEATURE: Auto-create site from landing page CTA URL - create site server-side, show toast, and redirect to site detail page instead of opening dialog
FIX: Fix hero form to pass entered URL through the auth flow - normalize domains without protocol, preserve URL in query params for both logged-in and visitor flows
FIX: Fix landing page "Audit my site" and "Start free audit" CTAs - redirect logged-in users to /orgs, visitors to /auth/signin with callbackUrl, and fix signin page to respect callbackUrl for already-authenticated users
FEATURE: Add Privacy Policy and Terms of Service legal pages with full content
FIX: Rework bento grid mockups with richer content - table-like crawler, score breakdown bars, detailed issue list, before/after meta tags, keyword table with volume/difficulty
FEATURE: Rework landing page - reduce from 20 to 10 sections, add URL input hero CTA, how-it-works section, SEOfix bento grid, streamlined testimonials
FEATURE: Rewrite bento section with 5 SEOfix-specific cards (crawler, health score, issue detection, content generation, keywords) with animated mockups
FEATURE: Create testimonials section with 6 customer testimonial cards in responsive grid
FEATURE: Update CTA section with new copy and single button linking to signin
FEATURE: Rewrite hero section with URL input CTA and instant audit signup
FEATURE: Rewrite pain section with 3 pain point cards and clear call-to-action
FEATURE: Create new how-it-works section with 3-step process flow visualization

## 2026-02-13

FEATURE: Add comprehensive E2E tests for SEO features (sites, audits, content suggestions, keywords, generate)
FEATURE: Add slow_page and large_page performance issue detection to SEO analyzer and scorer
FEATURE: Add pageSizeBytes metric to crawler and AuditPage schema
FEATURE: Add dashboard sections - recent audits, top issues, and quick actions below stat cards
CHORE: Remove users page, charts, nav link, subscribers chart, and project/users permission entries from auth
FIX: Display site name instead of UUID in org breadcrumb using breadcrumb labels context
FEATURE: Update logo to rising bar chart icon and replace favicon with new SVG logo
REFACTOR: Migrate all model IDs from nanoid(11) to UUID for standardized ID generation
REFACTOR: Rename src/lib/inngest to src/lib/jobs
REFACTOR: Migrate background jobs from Inngest to BullMQ for self-hosted Redis-based job queue at zero cost
FEATURE: Add full SEOfix MVP - website crawler, SEO health score, AI content optimization, niche detection, and content generation
FEATURE: Add 7 Prisma models (Site, Audit, AuditPage, AuditIssue, ContentSuggestion, NicheAnalysis, GeneratedContent)
FEATURE: Add SEO crawler engine with BFS crawling, HTML parsing via Cheerio, robots.txt and sitemap.xml support
FEATURE: Add SEO analyzer with 15 issue types across technical, content, links, and performance categories
FEATURE: Add weighted SEO scorer (Technical 40%, Content 30%, Links 20%, Performance 10%)
FEATURE: Add AI-powered suggestions using OpenAI GPT-4o for title, meta description, niche detection, and content generation
FEATURE: Add 4 Inngest background jobs (crawl-site, generate-suggestions, analyze-niche, generate-content)
FEATURE: Add Sites section with sidebar navigation and site management (add, edit, delete)
FEATURE: Add site overview page with score circle, breakdown chart, and audit trigger
FEATURE: Add audit history list and audit detail pages with issue list and pages table
FEATURE: Add content suggestions page with accept/reject actions
FEATURE: Add keywords and niche analysis page with analysis trigger
FEATURE: Add AI content generation page with form and content history
FEATURE: Add API routes for audit, niche, and content status polling
FEATURE: Add client-side polling hooks (useAuditStatus, useNicheStatus, useContentStatus)
FEATURE: Add plan limits for crawlPages and aiCredits across Free/Pro/Ultra plans
FEATURE: Update dashboard with SEO-relevant cards (total sites, avg score, total issues, latest audit)

## 2026-02-12

CHORE: Update all landing page copy to match SEOfix product - hero, features, stats, testimonials, pain points, CTA, and FAQ sections
CHORE: Initialize SEOfix project - update CLAUDE.md, site-config.ts, apply Linear theme, update landing page copy
