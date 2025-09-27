// schemas/agents.schema.js
import { z } from "zod";

export const createAgentSchema = z.object({
    name: z.string().min(3, "Name must be at least 3 characters"),
    slug: z.string().min(3, "Slug must be at least 3 characters").optional(),
    description: z.string().optional(),
    systemPrompt: z.string().min(3, "System prompt must be at least 3 characters"),
    modelName: z.string().min(3, "Model name must be at least 3 characters").optional().default("gpt-4o"),
    temperature: z.union([z.string(), z.number()]).transform((val) => {
      const num = typeof val === 'string' ? parseFloat(val) : val;
      return isNaN(num) ? 0.7 : num;
    }).refine((val) => val >= 0 && val <= 2, "Temperature must be between 0 and 2"),
    maxOutputTokens: z.union([z.string(), z.number()]).transform((val) => {
      const num = typeof val === 'string' ? parseInt(val) : val;
      return isNaN(num) ? 4000 : num;
    }).refine((val) => val > 0, "Max output tokens must be greater than 0"),
    providerOptions: z.record(z.any()).optional().default({}),
    isActive: z.boolean().optional().default(true),
    // New v5 features - matching the model
    tools: z.array(z.string()).optional().default([]),
    activeTools: z.array(z.string()).optional().default([]),
    metadata: z.union([z.string(), z.record(z.any())]).optional().default({})
  });
  
export const agentPromptSchema = z.object({
  systemPrompt: z.string().min(3, "System prompt must be at least 3 characters"),
  modelName: z.string().min(3, "Model name must be at least 3 characters"),
  temperature: z.union([z.string(), z.number()]).transform((val) => {
    const num = typeof val === 'string' ? parseFloat(val) : val;
    return isNaN(num) ? 0.7 : num;
  }).refine((val) => val >= 0 && val <= 2, "Temperature must be between 0 and 2"),
  maxOutputTokens: z.union([z.string(), z.number()]).transform((val) => {
    const num = typeof val === 'string' ? parseInt(val) : val;
    return isNaN(num) ? 4000 : num;
  }).refine((val) => val > 0, "Max output tokens must be greater than 0"),
});