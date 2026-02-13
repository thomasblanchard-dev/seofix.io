import OpenAI from "openai";
import { env } from "./env";

const openaiSingleton = () => {
  return new OpenAI({ apiKey: env.OPENAI_API_KEY });
};

type OpenAISingleton = ReturnType<typeof openaiSingleton>;

const globalForOpenAI = globalThis as unknown as {
  openai: OpenAISingleton | undefined;
};

export const openai = globalForOpenAI.openai ?? openaiSingleton();

if (process.env.NODE_ENV !== "production") globalForOpenAI.openai = openai;
