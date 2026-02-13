import * as cheerio from "cheerio";
import { logger } from "@/lib/logger";

export type CrawledPage = {
  url: string;
  statusCode: number;
  title: string | null;
  metaDescription: string | null;
  h1: string | null;
  h1Count: number;
  canonical: string | null;
  links: { href: string; text: string; isExternal: boolean }[];
  images: { src: string; alt: string | null }[];
  ogTitle: string | null;
  ogDescription: string | null;
  wordCount: number;
  loadTimeMs: number;
  pageSizeBytes: number;
  isIndexable: boolean;
};

export type CrawlResult = {
  pages: CrawledPage[];
  robotsTxt: string | null;
  sitemapUrls: string[];
  hasRobotsTxt: boolean;
  hasSitemap: boolean;
};

type CrawlOptions = {
  baseUrl: string;
  pageLimit: number;
  onProgress?: (scanned: number, total: number) => void;
};

const FETCH_TIMEOUT = 15_000;
const USER_AGENT = "SEOfix-Bot/1.0 (+https://seofix.io)";

async function fetchWithTimeout(
  url: string,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
    });
  } finally {
    clearTimeout(timeout);
  }
}

function normalizeUrl(href: string, baseUrl: string): string | null {
  try {
    const url = new URL(href, baseUrl);
    url.hash = "";
    url.search = "";
    return url.href;
  } catch {
    return null;
  }
}

function isSameOrigin(url: string, baseUrl: string): boolean {
  try {
    return new URL(url).origin === new URL(baseUrl).origin;
  } catch {
    return false;
  }
}

function parsePage(
  html: string,
  pageUrl: string,
  baseUrl: string,
): CrawledPage {
  const $ = cheerio.load(html);

  const title = $("title").first().text().trim() || null;
  const metaDescription =
    $('meta[name="description"]').attr("content")?.trim() ?? null;
  const h1 = $("h1").first().text().trim() || null;
  const h1Count = $("h1").length;
  const canonical = $('link[rel="canonical"]').attr("href")?.trim() ?? null;
  const ogTitle =
    $('meta[property="og:title"]').attr("content")?.trim() ?? null;
  const ogDescription =
    $('meta[property="og:description"]').attr("content")?.trim() ?? null;

  const robotsMeta =
    $('meta[name="robots"]').attr("content")?.toLowerCase() ?? "";
  const isIndexable =
    !robotsMeta.includes("noindex") && !robotsMeta.includes("none");

  const bodyText = $("body").text().replace(/\s+/g, " ").trim();
  const wordCount = bodyText ? bodyText.split(/\s+/).length : 0;

  const links: CrawledPage["links"] = [];
  $("a[href]").each((_, el) => {
    const href = $(el).attr("href");
    if (!href) return;
    const resolved = normalizeUrl(href, pageUrl);
    if (!resolved) return;
    links.push({
      href: resolved,
      text: $(el).text().trim(),
      isExternal: !isSameOrigin(resolved, baseUrl),
    });
  });

  const images: CrawledPage["images"] = [];
  $("img").each((_, el) => {
    const src = $(el).attr("src") ?? $(el).attr("data-src") ?? "";
    images.push({
      src,
      alt: $(el).attr("alt") ?? null,
    });
  });

  return {
    url: pageUrl,
    statusCode: 200,
    title,
    metaDescription,
    h1,
    h1Count,
    canonical,
    links,
    images,
    ogTitle,
    ogDescription,
    wordCount,
    loadTimeMs: 0,
    pageSizeBytes: 0,
    isIndexable,
  };
}

async function fetchRobotsTxt(
  baseUrl: string,
): Promise<{ content: string | null; exists: boolean }> {
  try {
    const response = await fetchWithTimeout(
      `${new URL(baseUrl).origin}/robots.txt`,
      FETCH_TIMEOUT,
    );
    if (response.ok) {
      return { content: await response.text(), exists: true };
    }
    return { content: null, exists: false };
  } catch {
    return { content: null, exists: false };
  }
}

async function fetchSitemap(
  baseUrl: string,
): Promise<{ urls: string[]; exists: boolean }> {
  try {
    const response = await fetchWithTimeout(
      `${new URL(baseUrl).origin}/sitemap.xml`,
      FETCH_TIMEOUT,
    );
    if (!response.ok) return { urls: [], exists: false };

    const xml = await response.text();
    const $ = cheerio.load(xml, { xml: true });
    const urls: string[] = [];
    $("loc").each((_, el) => {
      const loc = $(el).text().trim();
      if (loc) urls.push(loc);
    });
    return { urls, exists: true };
  } catch {
    return { urls: [], exists: false };
  }
}

export async function crawlSite(options: CrawlOptions): Promise<CrawlResult> {
  const { baseUrl, pageLimit, onProgress } = options;
  const visited = new Set<string>();
  const queue: string[] = [baseUrl];
  const pages: CrawledPage[] = [];

  const [robotsResult, sitemapResult] = await Promise.all([
    fetchRobotsTxt(baseUrl),
    fetchSitemap(baseUrl),
  ]);

  // Add sitemap URLs to queue
  for (const url of sitemapResult.urls) {
    if (isSameOrigin(url, baseUrl) && !visited.has(url)) {
      queue.push(url);
    }
  }

  // Sequential crawling is intentional to respect rate limits

  for (
    let url = queue.shift();
    url && pages.length < pageLimit;
    url = queue.shift()
  ) {
    const normalized = normalizeUrl(url, baseUrl);
    if (!normalized || visited.has(normalized)) continue;
    if (!isSameOrigin(normalized, baseUrl)) continue;

    visited.add(normalized);

    try {
      const startTime = Date.now();
      // eslint-disable-next-line no-await-in-loop
      const response = await fetchWithTimeout(normalized, FETCH_TIMEOUT);
      const loadTimeMs = Date.now() - startTime;

      const contentType = response.headers.get("content-type") ?? "";
      if (!contentType.includes("text/html")) {
        continue;
      }

      // eslint-disable-next-line no-await-in-loop
      const html = await response.text();
      const page = parsePage(html, normalized, baseUrl);
      page.statusCode = response.status;
      page.loadTimeMs = loadTimeMs;
      page.pageSizeBytes = new TextEncoder().encode(html).byteLength;
      pages.push(page);

      onProgress?.(pages.length, pageLimit);

      // Add internal links to queue
      for (const link of page.links) {
        if (
          !link.isExternal &&
          !visited.has(link.href) &&
          pages.length + queue.length < pageLimit * 2
        ) {
          queue.push(link.href);
        }
      }
    } catch (error) {
      logger.debug(`Failed to crawl ${normalized}:`, error);
    }
  }

  return {
    pages,
    robotsTxt: robotsResult.content,
    sitemapUrls: sitemapResult.urls,
    hasRobotsTxt: robotsResult.exists,
    hasSitemap: sitemapResult.exists,
  };
}
