import { Queue, Worker } from "bullmq";
import type { ConnectionOptions } from "bullmq";
import { logger } from "@/lib/logger";
import { processCrawlSite } from "./functions/crawl-site";
import { processGenerateSuggestions } from "./functions/generate-suggestions";
import { processAnalyzeNiche } from "./functions/analyze-niche";
import { processGenerateContent } from "./functions/generate-content";

const connection: ConnectionOptions = {
  url: process.env.REDIS_URL,
  maxRetriesPerRequest: null,
};

export const queues = {
  auditCrawl: new Queue("audit-crawl", { connection }),
  aiSuggestions: new Queue("ai-suggestions", { connection }),
  nicheAnalysis: new Queue("niche-analysis", { connection }),
  contentGeneration: new Queue("content-generation", { connection }),
};

export function startWorkers() {
  const crawlWorker = new Worker("audit-crawl", processCrawlSite, {
    connection,
    concurrency: 2,
  });

  const suggestionsWorker = new Worker(
    "ai-suggestions",
    processGenerateSuggestions,
    { connection, concurrency: 2 },
  );

  const nicheWorker = new Worker("niche-analysis", processAnalyzeNiche, {
    connection,
    concurrency: 2,
  });

  const contentWorker = new Worker(
    "content-generation",
    processGenerateContent,
    { connection, concurrency: 2 },
  );

  const workers = [crawlWorker, suggestionsWorker, nicheWorker, contentWorker];

  for (const worker of workers) {
    worker.on("completed", (job) => {
      logger.debug(
        `[BullMQ] Job ${job.id} completed on queue ${job.queueName}`,
      );
    });
    worker.on("failed", (job, err) => {
      logger.error(
        `[BullMQ] Job ${job?.id} failed on queue ${job?.queueName}:`,
        err,
      );
    });
  }

  logger.debug("[BullMQ] All workers started");
}
