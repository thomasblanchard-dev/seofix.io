import { serve } from "inngest/next";
import { inngest } from "@/lib/inngest/client";
import { crawlSiteFunction } from "@/lib/inngest/functions/crawl-site";
import { generateSuggestionsFunction } from "@/lib/inngest/functions/generate-suggestions";
import { analyzeNicheFunction } from "@/lib/inngest/functions/analyze-niche";
import { generateContentFunction } from "@/lib/inngest/functions/generate-content";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [
    crawlSiteFunction,
    generateSuggestionsFunction,
    analyzeNicheFunction,
    generateContentFunction,
  ],
});
