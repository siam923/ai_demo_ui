import { z } from "zod";

// Define the schema for message metadata compatible with AI SDK 5.0 beta
export const messageMetadataSchema = z.object({
    usage: z.object({
      totalTokens: z.number().optional(),
      promptTokens: z.number().optional(),
      completionTokens: z.number().optional(),
    }).optional(),
    finishReason: z.string().optional(),
    modelId: z.string().optional(),
    providerMetadata: z.record(z.string(), z.any()).optional(),
  }).optional();

  export const customDataPartSchema = z.object({
    type: z.string(),
    data: z.any(),
  });

  export const dataPartSchemas = {
    'message-metadata': messageMetadataSchema,
    'custom-data': customDataPartSchema,
  };