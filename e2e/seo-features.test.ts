import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { expect, test } from "@playwright/test";
import { createTestAccount, signInAccount } from "./utils/auth-test";
import { retry } from "./utils/retry";

test.describe("SEO Features", () => {
  let orgSlug: string;
  let siteId: string;
  let auditId: string;
  let organizationId: string;
  let userData: { name: string; email: string; password: string };

  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage();

    // Create test account and get redirected to org
    userData = await createTestAccount({
      page,
      callbackURL: "/orgs",
    });

    await page.waitForURL(/\/orgs\/[^/]+$/);

    // Extract org slug from URL
    const url = new URL(page.url());
    orgSlug = url.pathname.split("/")[2];

    // Find the organization in DB
    const org = await retry(
      async () =>
        prisma.organization.findFirstOrThrow({
          where: { slug: orgSlug },
        }),
      { maxAttempts: 5, delayMs: 1000, backoff: true },
    );
    organizationId = org.id;

    // Create real Stripe subscription (pro plan) so AI-gated pages are accessible
    const stripeCustomer = await stripe.customers.create({
      name: `E2E Test Org ${organizationId}`,
      metadata: { e2e: "true", organizationId },
    });
    const stripeSubscription = await stripe.subscriptions.create({
      customer: stripeCustomer.id,
      items: [{ price: process.env.STRIPE_PRO_PLAN_ID }],
      trial_period_days: 14,
      metadata: { e2e: "true", organizationId },
    });
    await prisma.subscription.create({
      data: {
        plan: "pro",
        referenceId: organizationId,
        stripeCustomerId: stripeCustomer.id,
        stripeSubscriptionId: stripeSubscription.id,
        status: "active",
        periodStart: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        periodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    // Seed: Site
    const site = await prisma.site.create({
      data: {
        name: "Test Site",
        url: "https://example.com",
        organizationId,
      },
    });
    siteId = site.id;

    // Seed: Audit (completed)
    const audit = await prisma.audit.create({
      data: {
        siteId,
        status: "completed",
        score: 72,
        scoreBreakdown: {
          technical: 80,
          content: 65,
          links: 70,
          performance: 75,
        },
        pagesScanned: 2,
        startedAt: new Date(Date.now() - 60000),
        completedAt: new Date(),
      },
    });
    auditId = audit.id;

    // Seed: AuditPages
    const homePage = await prisma.auditPage.create({
      data: {
        auditId,
        url: "https://example.com/",
        statusCode: 200,
        title: "Example Home Page",
        metaDescription: "Welcome to the example website.",
        h1: "Welcome to Example",
        wordCount: 850,
        loadTimeMs: 1200,
        pageSizeBytes: 45000,
        isIndexable: true,
      },
    });

    const aboutPage = await prisma.auditPage.create({
      data: {
        auditId,
        url: "https://example.com/about",
        statusCode: 200,
        title: "About Us",
        metaDescription: null,
        h1: "About Our Company",
        wordCount: 420,
        loadTimeMs: 800,
        pageSizeBytes: 32000,
        isIndexable: true,
      },
    });

    // Seed: AuditIssues (1 critical, 2 warning, 1 info)
    await prisma.auditIssue.createMany({
      data: [
        {
          auditId,
          auditPageId: aboutPage.id,
          type: "missing_meta",
          severity: "critical",
          category: "content",
          message: "Missing meta description on /about",
          suggestion:
            "Add a meta description between 120-160 characters for the about page.",
        },
        {
          auditId,
          auditPageId: homePage.id,
          type: "long_title",
          severity: "warning",
          category: "content",
          message: "Title tag is too long on homepage",
          suggestion: "Shorten the title to 60 characters or fewer.",
        },
        {
          auditId,
          auditPageId: null,
          type: "missing_sitemap",
          severity: "warning",
          category: "technical",
          message: "No sitemap.xml found",
          suggestion:
            "Create a sitemap.xml to help search engines discover your pages.",
        },
        {
          auditId,
          auditPageId: homePage.id,
          type: "missing_alt",
          severity: "info",
          category: "content",
          message: "Images missing alt attributes on homepage",
          suggestion:
            "Add descriptive alt text to all images for accessibility and SEO.",
        },
      ],
    });

    // Seed: ContentSuggestions
    await prisma.contentSuggestion.createMany({
      data: [
        {
          auditPageId: homePage.id,
          type: "title",
          originalValue: "Example Home Page",
          suggestedValue:
            "Example | Your Trusted Partner for Quality Solutions",
          reasoning:
            "The current title is generic. A more descriptive title improves CTR.",
          status: "pending",
        },
        {
          auditPageId: aboutPage.id,
          type: "meta_description",
          originalValue: null,
          suggestedValue:
            "Learn about Example company, our mission, values, and the team behind our quality solutions. Discover why thousands trust us.",
          reasoning:
            "The about page has no meta description, which is critical for search results.",
          status: "pending",
        },
      ],
    });

    // Seed: NicheAnalysis (completed)
    await prisma.nicheAnalysis.create({
      data: {
        siteId,
        status: "completed",
        niche: "Digital Marketing",
        confidence: 0.85,
        summary:
          "The website focuses on digital marketing services and SEO solutions for small businesses.",
        keywords: [
          "digital marketing",
          "SEO services",
          "online marketing",
          "content strategy",
          "search engine optimization",
        ],
        topics: [
          "SEO Best Practices",
          "Content Marketing",
          "Social Media Strategy",
        ],
        competitors: ["Moz", "Ahrefs", "SEMrush"],
        subNiches: ["Local SEO", "E-commerce SEO"],
      },
    });

    // Seed: GeneratedContent (completed blog post)
    await prisma.generatedContent.create({
      data: {
        siteId,
        type: "blog_post",
        status: "completed",
        title: "10 SEO Tips for Small Businesses in 2026",
        slug: "10-seo-tips-small-businesses-2026",
        metaDescription:
          "Discover the top 10 actionable SEO tips for small businesses looking to increase organic traffic in 2026.",
        content:
          "# 10 SEO Tips for Small Businesses\n\nSearch engine optimization remains one of the most effective ways to drive organic traffic...",
        targetKeyword: "SEO tips small business",
        wordCount: 1200,
      },
    });

    await page.close();
  });

  test.beforeEach(async ({ page }) => {
    await signInAccount({
      page,
      userData,
      callbackURL: `/orgs/${orgSlug}/sites`,
    });
  });

  test.afterAll(async () => {
    // Clean up seeded data (cascade will handle children)
    if (siteId) {
      await prisma.site.delete({ where: { id: siteId } }).catch(() => {
        // Site may already be deleted by cascade
      });
    }
  });

  test("Sites list page shows seeded site", async ({ page }) => {
    await page.goto(`/orgs/${orgSlug}/sites`);

    await expect(page.getByRole("heading", { name: "Sites" })).toBeVisible();

    // Site card should show name, URL, and score
    await expect(page.getByText("Test Site")).toBeVisible();
    await expect(page.getByText("https://example.com")).toBeVisible();
    await expect(page.getByText("72")).toBeVisible();
  });

  test("Add Site dialog works", async ({ page }) => {
    if (siteId) {
      await prisma.site.delete({ where: { id: siteId } }).catch(() => {
        // Site may already be deleted by cascade
      });
    }

    await page.goto(`/orgs/${orgSlug}/sites`);

    // Open the Add Site dialog
    await page.getByRole("button", { name: /add site/i }).click();

    // Dialog should appear
    await expect(page.getByText("Add a new site")).toBeVisible();

    // Fill the form
    await page.getByLabel(/site name/i).fill("New Test Site");
    await page.getByLabel(/url/i).fill("https://newsite.example.com");

    // Submit
    await page
      .getByRole("button", { name: /add site/i })
      .last()
      .click();

    // Should navigate or show the new site
    await expect(
      page.getByRole("heading", { name: "New Test Site" }),
    ).toBeVisible({
      timeout: 10000,
    });

    // Clean up the extra site
    const newSite = await prisma.site.findFirst({
      where: {
        organizationId,
        name: "New Test Site",
      },
    });
    if (newSite) {
      await prisma.site.delete({ where: { id: newSite.id } });
    }
  });

  test("Site overview page shows score and stats", async ({ page }) => {
    await page.goto(`/orgs/${orgSlug}/sites/${siteId}`, {
      waitUntil: "networkidle",
    });

    // Page heading is the site name (use first to avoid breadcrumb duplicate)
    await expect(
      page.getByRole("heading", { name: "Test Site" }).first(),
    ).toBeVisible({ timeout: 10000 });

    // Score should be visible
    await expect(page.getByText("72", { exact: true })).toBeVisible();

    // Stats cards
    await expect(page.getByText("Pages Scanned")).toBeVisible();
    await expect(page.getByText("Issues Found")).toBeVisible();
    await expect(page.getByText("Last Audit")).toBeVisible();

    // Score breakdown
    await expect(page.getByText("Score Breakdown")).toBeVisible();
    await expect(page.getByText("Technical", { exact: true })).toBeVisible();
    await expect(
      page.getByText("Content", { exact: true }).first(),
    ).toBeVisible();
    await expect(page.getByText("Links", { exact: true })).toBeVisible();
    await expect(page.getByText("Performance", { exact: true })).toBeVisible();
  });

  test("Audit history page shows completed audit", async ({ page }) => {
    await page.goto(`/orgs/${orgSlug}/sites/${siteId}/audits`, {
      waitUntil: "networkidle",
    });

    // Audits tab should be selected
    await expect(
      page.getByRole("tab", { name: "Audits", selected: true }),
    ).toBeVisible({ timeout: 10000 });

    // Should show the completed audit with badge
    await expect(page.getByText("completed")).toBeVisible();

    // Score visible
    await expect(page.getByText("72")).toBeVisible();
  });

  test("Audit detail page shows issues and pages", async ({ page }) => {
    await page.goto(`/orgs/${orgSlug}/sites/${siteId}/audits/${auditId}`, {
      waitUntil: "networkidle",
    });

    await expect(
      page.getByRole("heading", { name: "Audit Results" }),
    ).toBeVisible({ timeout: 10000 });

    // Score
    await expect(page.getByText("72", { exact: true })).toBeVisible();

    // Score breakdown categories
    await expect(page.getByText("Technical", { exact: true })).toBeVisible();
    await expect(
      page.getByText("Content", { exact: true }).first(),
    ).toBeVisible();
    await expect(page.getByText("Links", { exact: true })).toBeVisible();
    await expect(page.getByText("Performance", { exact: true })).toBeVisible();

    // Issues section
    await expect(page.getByText(/All Issues/)).toBeVisible();

    // Severity badges
    await expect(
      page.getByText("critical", { exact: true }).first(),
    ).toBeVisible();
    await expect(
      page.getByText("warning", { exact: true }).first(),
    ).toBeVisible();
    await expect(page.getByText("info", { exact: true }).first()).toBeVisible();

    // Issue messages
    await expect(
      page.getByText("Missing meta description on /about"),
    ).toBeVisible();
    await expect(page.getByText("No sitemap.xml found")).toBeVisible();

    // Pages table
    await expect(page.getByText("Pages").first()).toBeVisible();
    await expect(page.getByText("https://example.com/").first()).toBeVisible();
    await expect(
      page.getByText("https://example.com/about").first(),
    ).toBeVisible();
  });

  test("Content suggestions page shows suggestions with accept/reject", async ({
    page,
  }) => {
    await page.goto(`/orgs/${orgSlug}/sites/${siteId}/content`, {
      waitUntil: "networkidle",
    });

    // Content tab should be selected
    await expect(
      page.getByRole("tab", { name: "Content", selected: true }),
    ).toBeVisible({ timeout: 10000 });

    // Type badges
    await expect(page.getByText("Title").first()).toBeVisible();
    await expect(page.getByText("Meta Description").first()).toBeVisible();

    // Status badges (both pending)
    const pendingBadges = page.getByText("pending");
    await expect(pendingBadges.first()).toBeVisible();

    // Original and suggested values
    await expect(page.getByText("Example Home Page")).toBeVisible();
    await expect(
      page.getByText("Example | Your Trusted Partner for Quality Solutions"),
    ).toBeVisible();

    // Reasoning
    await expect(page.getByText(/current title is generic/i)).toBeVisible();

    // Test accept button on first suggestion
    const acceptButtons = page.getByRole("button", { name: /accept/i });
    await acceptButtons.first().click();

    // Wait for status to update (server action + page reload)
    await expect(page.getByText("accepted").first()).toBeVisible({
      timeout: 15000,
    });
  });

  test("Keywords & Niche page shows analysis results", async ({ page }) => {
    await page.goto(`/orgs/${orgSlug}/sites/${siteId}/keywords`, {
      waitUntil: "networkidle",
    });

    // Keywords tab should be selected
    await expect(
      page.getByRole("tab", { name: "Keywords", selected: true }),
    ).toBeVisible({ timeout: 10000 });

    // Niche Analysis card
    await expect(page.getByText("Niche Analysis")).toBeVisible();
    await expect(
      page.getByText("Digital Marketing", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("85%")).toBeVisible();
    await expect(page.getByText(/digital marketing services/i)).toBeVisible();

    // Keywords card title (inside card, not the tab)
    await expect(
      page.locator("[data-slot='card-title']").filter({ hasText: "Keywords" }),
    ).toBeVisible();
    await expect(
      page.getByText("digital marketing", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("SEO services")).toBeVisible();

    // Topics card
    await expect(page.getByText("Topics", { exact: true })).toBeVisible();
    await expect(page.getByText("SEO Best Practices")).toBeVisible();
    await expect(page.getByText("Content Marketing")).toBeVisible();

    // Competitors card
    await expect(page.getByText("Competitors")).toBeVisible();
    await expect(page.getByText("Moz")).toBeVisible();
    await expect(page.getByText("Ahrefs")).toBeVisible();
  });

  test("Generate content page shows form and generated content", async ({
    page,
  }) => {
    await page.goto(`/orgs/${orgSlug}/sites/${siteId}/generate`, {
      waitUntil: "networkidle",
    });

    // Generate tab should be selected
    await expect(
      page.getByRole("tab", { name: "Generate", selected: true }),
    ).toBeVisible({ timeout: 10000 });

    // Form elements
    await expect(page.getByText("New Content")).toBeVisible();
    await expect(page.getByLabel(/target keyword/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /generate/i })).toBeVisible();

    // Generated content card
    await expect(
      page.getByText("10 SEO Tips for Small Businesses in 2026"),
    ).toBeVisible();

    // Type and status badges (use locator to target badge span, not the select option)
    await expect(
      page.locator("span").filter({ hasText: "Blog Post" }),
    ).toBeVisible();
    await expect(page.getByText("completed", { exact: true })).toBeVisible();

    // Target keyword
    await expect(page.getByText("SEO tips small business")).toBeVisible();

    // Word count
    await expect(page.getByText("1200")).toBeVisible();
  });
});
