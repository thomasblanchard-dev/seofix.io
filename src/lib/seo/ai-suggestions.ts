import { openai } from "@/lib/openai";
import { logger } from "@/lib/logger";

export type TitleSuggestion = {
  suggestedTitle: string;
  reasoning: string;
};

export type MetaSuggestion = {
  suggestedMeta: string;
  reasoning: string;
};

export type NicheDetectionResult = {
  niche: string;
  subNiches: string[];
  confidence: number;
  keywords: string[];
  topics: string[];
  competitors: string[];
  summary: string;
};

export type GeneratedBlogPost = {
  title: string;
  slug: string;
  metaDescription: string;
  content: string;
  wordCount: number;
};

export async function generateTitleSuggestion(
  currentTitle: string | null,
  pageContent: string,
  pageUrl: string,
): Promise<TitleSuggestion> {
  const truncatedContent = pageContent.slice(0, 2000);

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You are an SEO expert. Generate an optimized title tag for a web page.
Rules:
- Maximum 60 characters
- Include primary keyword naturally
- Make it compelling for clicks
- Return JSON: { "suggestedTitle": "...", "reasoning": "..." }`,
      },
      {
        role: "user",
        content: `URL: ${pageUrl}
Current title: ${currentTitle ?? "(none)"}
Page content excerpt: ${truncatedContent}`,
      },
    ],
  });

  const result = JSON.parse(response.choices[0].message.content ?? "{}");
  return {
    suggestedTitle: result.suggestedTitle ?? "",
    reasoning: result.reasoning ?? "",
  };
}

export async function generateMetaSuggestion(
  currentMeta: string | null,
  pageContent: string,
  pageUrl: string,
): Promise<MetaSuggestion> {
  const truncatedContent = pageContent.slice(0, 2000);

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You are an SEO expert. Generate an optimized meta description for a web page.
Rules:
- Between 120-160 characters
- Include a clear call-to-action
- Mention the primary benefit or topic
- Return JSON: { "suggestedMeta": "...", "reasoning": "..." }`,
      },
      {
        role: "user",
        content: `URL: ${pageUrl}
Current meta description: ${currentMeta ?? "(none)"}
Page content excerpt: ${truncatedContent}`,
      },
    ],
  });

  const result = JSON.parse(response.choices[0].message.content ?? "{}");
  return {
    suggestedMeta: result.suggestedMeta ?? "",
    reasoning: result.reasoning ?? "",
  };
}

export async function detectNiche(
  siteUrl: string,
  pageContents: { url: string; title: string | null; content: string }[],
): Promise<NicheDetectionResult> {
  const pagesContext = pageContents
    .slice(0, 10)
    .map(
      (p) =>
        `URL: ${p.url}\nTitle: ${p.title ?? "(none)"}\nContent: ${p.content.slice(0, 500)}`,
    )
    .join("\n---\n");

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You are an SEO analyst. Analyze a website to detect its niche, keywords, and competitors.
Return JSON:
{
  "niche": "primary niche (e.g., 'SaaS Project Management')",
  "subNiches": ["sub-niche 1", "sub-niche 2"],
  "confidence": 0.0-1.0,
  "keywords": ["keyword1", "keyword2", ...] (top 20 relevant keywords),
  "topics": ["topic1", "topic2", ...] (top 10 content topics to cover),
  "competitors": ["competitor1.com", "competitor2.com", ...] (top 5 likely competitors),
  "summary": "brief analysis summary"
}`,
      },
      {
        role: "user",
        content: `Website: ${siteUrl}\n\nPages:\n${pagesContext}`,
      },
    ],
  });

  const result = JSON.parse(response.choices[0].message.content ?? "{}");
  return {
    niche: result.niche ?? "Unknown",
    subNiches: result.subNiches ?? [],
    confidence: result.confidence ?? 0,
    keywords: result.keywords ?? [],
    topics: result.topics ?? [],
    competitors: result.competitors ?? [],
    summary: result.summary ?? "",
  };
}

export async function generateBlogPost(
  siteUrl: string,
  niche: string,
  targetKeyword: string,
  siteContext: string,
): Promise<GeneratedBlogPost> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You are an expert SEO content writer. Generate a high-quality blog post optimized for the given keyword.
Rules:
- Write in a natural, engaging tone
- Include the target keyword naturally (2-3% density)
- Use proper heading structure (H2, H3)
- Aim for 1000-1500 words
- Include actionable tips and insights
- Write content in Markdown format
Return JSON:
{
  "title": "SEO-optimized title (max 60 chars)",
  "slug": "url-friendly-slug",
  "metaDescription": "compelling meta description (120-160 chars)",
  "content": "full markdown content",
  "wordCount": number
}`,
      },
      {
        role: "user",
        content: `Website: ${siteUrl}
Niche: ${niche}
Target keyword: ${targetKeyword}
Site context: ${siteContext}`,
      },
    ],
  });

  const result = JSON.parse(response.choices[0].message.content ?? "{}");

  const content = result.content ?? "";
  const wordCount = content.split(/\s+/).filter(Boolean).length;

  return {
    title: result.title ?? "",
    slug: result.slug ?? targetKeyword.toLowerCase().replace(/\s+/g, "-"),
    metaDescription: result.metaDescription ?? "",
    content,
    wordCount: result.wordCount ?? wordCount,
  };
}

export async function generateLandingPage(
  siteUrl: string,
  niche: string,
  targetKeyword: string,
  siteContext: string,
): Promise<GeneratedBlogPost> {
  logger.debug(
    `Generating landing page for ${siteUrl} targeting "${targetKeyword}"`,
  );

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You are an expert SEO content writer. Generate a high-converting landing page optimized for the given keyword.
Rules:
- Write compelling headlines and subheadlines
- Include clear value propositions
- Use proper heading structure (H2, H3)
- Include a clear call-to-action
- Aim for 800-1200 words
- Write content in Markdown format
Return JSON:
{
  "title": "SEO-optimized title (max 60 chars)",
  "slug": "url-friendly-slug",
  "metaDescription": "compelling meta description (120-160 chars)",
  "content": "full markdown content",
  "wordCount": number
}`,
      },
      {
        role: "user",
        content: `Website: ${siteUrl}
Niche: ${niche}
Target keyword: ${targetKeyword}
Site context: ${siteContext}`,
      },
    ],
  });

  const result = JSON.parse(response.choices[0].message.content ?? "{}");
  const content = result.content ?? "";
  const wordCount = content.split(/\s+/).filter(Boolean).length;

  return {
    title: result.title ?? "",
    slug: result.slug ?? targetKeyword.toLowerCase().replace(/\s+/g, "-"),
    metaDescription: result.metaDescription ?? "",
    content,
    wordCount: result.wordCount ?? wordCount,
  };
}
