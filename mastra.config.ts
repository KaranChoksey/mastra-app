import { Mastra } from "@mastra/core/mastra";
import { PinoLogger } from "@mastra/loggers";
import { LibSQLStore } from "@mastra/libsql";
import { createOpenAI } from "@ai-sdk/openai";
import { Agent } from "@mastra/core/agent";


//  Create an OpenAI provider
const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

// ✅ Example Agent (uses OpenAI model)
const supportAgent = new Agent({
  name: "support-agent",
  instructions: "You are a helpful support assistant.",
  model: openai("gpt-4o-mini"), // pick the model here
});



// ✅ Initialize Mastra
export const mastra = new Mastra({
  
  agents: {
    support: supportAgent,
  },
  storage: new LibSQLStore({
    url: ":memory:",
  }),
  logger: new PinoLogger({
    name: "Mastra",
    level: "info",
  }),
});
