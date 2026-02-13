import type { CrawlResult, CrawledPage } from "./crawler";

export type IssueSeverity = "critical" | "warning" | "info";
export type IssueCategory = "technical" | "content" | "links" | "performance";

export type IssueType =
  | "missing_title"
  | "missing_meta"
  | "broken_link"
  | "missing_h1"
  | "duplicate_title"
  | "missing_alt"
  | "missing_canonical"
  | "thin_content"
  | "orphan_page"
  | "long_title"
  | "long_meta"
  | "multiple_h1"
  | "missing_og"
  | "missing_robots"
  | "missing_sitemap"
  | "slow_page"
  | "large_page";

export type DetectedIssue = {
  type: IssueType;
  severity: IssueSeverity;
  category: IssueCategory;
  message: string;
  pageUrl?: string;
  details?: Record<string, unknown>;
  suggestion: string;
};

const ISSUE_CONFIG: Record<
  IssueType,
  { severity: IssueSeverity; category: IssueCategory }
> = {
  missing_title: { severity: "critical", category: "content" },
  missing_meta: { severity: "critical", category: "content" },
  broken_link: { severity: "critical", category: "links" },
  missing_h1: { severity: "warning", category: "content" },
  duplicate_title: { severity: "warning", category: "content" },
  missing_alt: { severity: "warning", category: "content" },
  missing_canonical: { severity: "warning", category: "technical" },
  thin_content: { severity: "warning", category: "content" },
  orphan_page: { severity: "warning", category: "links" },
  long_title: { severity: "warning", category: "content" },
  long_meta: { severity: "warning", category: "content" },
  multiple_h1: { severity: "warning", category: "content" },
  missing_og: { severity: "info", category: "content" },
  missing_robots: { severity: "info", category: "technical" },
  missing_sitemap: { severity: "info", category: "technical" },
  slow_page: { severity: "warning", category: "performance" },
  large_page: { severity: "warning", category: "performance" },
};

const THIN_CONTENT_THRESHOLD = 300;
const TITLE_MAX_LENGTH = 60;
const META_MAX_LENGTH = 160;
const SLOW_PAGE_THRESHOLD_MS = 3000;
const LARGE_PAGE_THRESHOLD_BYTES = 5 * 1024 * 1024; // 5 MB

function analyzePageIssues(
  page: CrawledPage,
  allPageUrls: Set<string>,
  linkedUrls: Set<string>,
): DetectedIssue[] {
  const issues: DetectedIssue[] = [];

  if (!page.title) {
    issues.push({
      ...ISSUE_CONFIG.missing_title,
      type: "missing_title",
      message: "Page is missing a title tag",
      pageUrl: page.url,
      suggestion:
        "Add a descriptive title tag (50-60 characters) for this page.",
    });
  } else if (page.title.length > TITLE_MAX_LENGTH) {
    issues.push({
      ...ISSUE_CONFIG.long_title,
      type: "long_title",
      message: `Title tag is too long (${page.title.length} characters)`,
      pageUrl: page.url,
      details: {
        currentLength: page.title.length,
        maxLength: TITLE_MAX_LENGTH,
      },
      suggestion: `Shorten the title to ${TITLE_MAX_LENGTH} characters or less.`,
    });
  }

  if (!page.metaDescription) {
    issues.push({
      ...ISSUE_CONFIG.missing_meta,
      type: "missing_meta",
      message: "Page is missing a meta description",
      pageUrl: page.url,
      suggestion:
        "Add a compelling meta description (120-160 characters) to improve click-through rates.",
    });
  } else if (page.metaDescription.length > META_MAX_LENGTH) {
    issues.push({
      ...ISSUE_CONFIG.long_meta,
      type: "long_meta",
      message: `Meta description is too long (${page.metaDescription.length} characters)`,
      pageUrl: page.url,
      details: {
        currentLength: page.metaDescription.length,
        maxLength: META_MAX_LENGTH,
      },
      suggestion: `Shorten the meta description to ${META_MAX_LENGTH} characters or less.`,
    });
  }

  if (!page.h1) {
    issues.push({
      ...ISSUE_CONFIG.missing_h1,
      type: "missing_h1",
      message: "Page is missing an H1 heading",
      pageUrl: page.url,
      suggestion:
        "Add a single, descriptive H1 heading that includes your target keyword.",
    });
  }

  if (page.h1Count > 1) {
    issues.push({
      ...ISSUE_CONFIG.multiple_h1,
      type: "multiple_h1",
      message: `Page has ${page.h1Count} H1 headings (should have exactly 1)`,
      pageUrl: page.url,
      details: { count: page.h1Count },
      suggestion:
        "Use only one H1 heading per page. Use H2-H6 for subheadings.",
    });
  }

  if (!page.canonical) {
    issues.push({
      ...ISSUE_CONFIG.missing_canonical,
      type: "missing_canonical",
      message: "Page is missing a canonical URL",
      pageUrl: page.url,
      suggestion:
        "Add a canonical link tag to prevent duplicate content issues.",
    });
  }

  if (page.wordCount < THIN_CONTENT_THRESHOLD && page.isIndexable) {
    issues.push({
      ...ISSUE_CONFIG.thin_content,
      type: "thin_content",
      message: `Page has thin content (${page.wordCount} words)`,
      pageUrl: page.url,
      details: { wordCount: page.wordCount, threshold: THIN_CONTENT_THRESHOLD },
      suggestion: `Add more quality content. Aim for at least ${THIN_CONTENT_THRESHOLD} words.`,
    });
  }

  if (!page.ogTitle || !page.ogDescription) {
    issues.push({
      ...ISSUE_CONFIG.missing_og,
      type: "missing_og",
      message: "Page is missing Open Graph tags",
      pageUrl: page.url,
      details: {
        hasOgTitle: !!page.ogTitle,
        hasOgDescription: !!page.ogDescription,
      },
      suggestion:
        "Add og:title and og:description meta tags for better social media sharing.",
    });
  }

  for (const img of page.images) {
    if (!img.alt) {
      issues.push({
        ...ISSUE_CONFIG.missing_alt,
        type: "missing_alt",
        message: "Image is missing alt text",
        pageUrl: page.url,
        details: { imageSrc: img.src },
        suggestion:
          "Add descriptive alt text to all images for accessibility and SEO.",
      });
      break; // One issue per page for missing alt
    }
  }

  if (page.loadTimeMs > SLOW_PAGE_THRESHOLD_MS) {
    issues.push({
      ...ISSUE_CONFIG.slow_page,
      type: "slow_page",
      message: `Page loads slowly (${(page.loadTimeMs / 1000).toFixed(1)}s)`,
      pageUrl: page.url,
      details: {
        loadTimeMs: page.loadTimeMs,
        threshold: SLOW_PAGE_THRESHOLD_MS,
      },
      suggestion: `Optimize page load time. Aim for under ${SLOW_PAGE_THRESHOLD_MS / 1000}s.`,
    });
  }

  if (page.pageSizeBytes > LARGE_PAGE_THRESHOLD_BYTES) {
    const sizeMb = (page.pageSizeBytes / (1024 * 1024)).toFixed(1);
    issues.push({
      ...ISSUE_CONFIG.large_page,
      type: "large_page",
      message: `Page is too large (${sizeMb} MB)`,
      pageUrl: page.url,
      details: {
        pageSizeBytes: page.pageSizeBytes,
        threshold: LARGE_PAGE_THRESHOLD_BYTES,
      },
      suggestion:
        "Reduce page size by optimizing images, minifying CSS/JS, and removing unnecessary content.",
    });
  }

  // Check for orphan pages (not linked from any other page)
  if (!linkedUrls.has(page.url) && allPageUrls.size > 1) {
    issues.push({
      ...ISSUE_CONFIG.orphan_page,
      type: "orphan_page",
      message: "Page is not linked from any other page on the site",
      pageUrl: page.url,
      suggestion: "Add internal links to this page from other relevant pages.",
    });
  }

  return issues;
}

export function analyzeSite(crawlResult: CrawlResult): DetectedIssue[] {
  const issues: DetectedIssue[] = [];
  const { pages, hasRobotsTxt, hasSitemap } = crawlResult;

  const allPageUrls = new Set(pages.map((p) => p.url));

  // Build a set of all URLs that are linked to from other pages
  const linkedUrls = new Set<string>();
  for (const page of pages) {
    for (const link of page.links) {
      if (!link.isExternal) {
        linkedUrls.add(link.href);
      }
    }
  }

  // Check for duplicate titles
  const titleMap = new Map<string, string[]>();
  for (const page of pages) {
    if (page.title) {
      const existing = titleMap.get(page.title) ?? [];
      existing.push(page.url);
      titleMap.set(page.title, existing);
    }
  }

  for (const [title, urls] of titleMap) {
    if (urls.length > 1) {
      for (const url of urls) {
        issues.push({
          ...ISSUE_CONFIG.duplicate_title,
          type: "duplicate_title",
          message: `Duplicate title found on ${urls.length} pages`,
          pageUrl: url,
          details: { title, duplicateUrls: urls },
          suggestion: "Each page should have a unique title tag.",
        });
      }
    }
  }

  // Check for broken links (links pointing to pages that returned non-200)
  const statusByUrl = new Map(pages.map((p) => [p.url, p.statusCode]));
  for (const page of pages) {
    for (const link of page.links) {
      if (!link.isExternal) {
        const status = statusByUrl.get(link.href);
        if (status && status >= 400) {
          issues.push({
            ...ISSUE_CONFIG.broken_link,
            type: "broken_link",
            message: `Broken link found (HTTP ${status})`,
            pageUrl: page.url,
            details: { targetUrl: link.href, statusCode: status },
            suggestion: "Fix or remove this broken link.",
          });
        }
      }
    }
  }

  // Per-page analysis
  for (const page of pages) {
    issues.push(...analyzePageIssues(page, allPageUrls, linkedUrls));
  }

  // Site-wide checks
  if (!hasRobotsTxt) {
    issues.push({
      ...ISSUE_CONFIG.missing_robots,
      type: "missing_robots",
      message: "No robots.txt file found",
      suggestion: "Create a robots.txt file to guide search engine crawlers.",
    });
  }

  if (!hasSitemap) {
    issues.push({
      ...ISSUE_CONFIG.missing_sitemap,
      type: "missing_sitemap",
      message: "No sitemap.xml file found",
      suggestion:
        "Create a sitemap.xml to help search engines discover your pages.",
    });
  }

  return issues;
}
