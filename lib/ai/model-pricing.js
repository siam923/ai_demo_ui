// OpenAI Model Pricing (as of April 2025)
// Prices are in USD per 1M tokens

export const MODEL_PRICING = {
  // GPT-4o models
  "gpt-4o": {
    input: 5.00,  // $5 per 1M input tokens
    output: 15.00, // $15 per 1M output tokens
    name: "GPT-4o"
  },
  "gpt-4o-mini": {
    input: 0.15,  // $0.15 per 1M input tokens
    output: 0.60,  // $0.60 per 1M output tokens
    name: "GPT-4o Mini"
  },
  // GPT-4.1 models (latest as of April 2025)
  "gpt-4.1": {
    input: 2.00,  // $2 per 1M input tokens
    output: 8.00,  // $8 per 1M output tokens
    name: "GPT-4.1"
  },
  "gpt-4.1-mini": {
    input: 0.40,
    output: 1.60,
    name: "GPT-4.1 Mini"
  },
  "gpt-4.1-nano": {
    input: 0.10,
    output: 0.40,
    name: "GPT-4.1 Nano"
  },
  
  // GPT-4 Turbo
 "gpt-4.5-preview": {
    input: 75.0,
    output: 150.00,
    name: "GPT-4.5 Preview"
  },
  "gpt-image-1": {
    input: 5.00,
    output: 0.00,
    name: "GPT-Image-1"
  },
  
  // Claude models (Anthropic) - for comparison
  "claude-3-opus": {
    input: 15.00,
    output: 75.00,
    name: "Claude 3 Opus"
  },
  "claude-3-sonnet": {
    input: 3.00,
    output: 15.00,
    name: "Claude 3 Sonnet"
  },
  "claude-3-haiku": {
    input: 0.25,
    output: 1.25,
    name: "Claude 3 Haiku"
  },
  
  // Default for unknown models
  "default": {
    input: 5.00,
    output: 15.00,
    name: "Unknown Model"
  }
};

/**
 * Calculate the estimated cost for token usage
 * @param {string} model - The model name
 * @param {number} inputTokens - Number of input tokens
 * @param {number} outputTokens - Number of output tokens
 * @returns {number} - Estimated cost in USD
 */
export function calculateCost(model, inputTokens, outputTokens) {
  // Find the pricing for the model, fallback to default
  const pricing = MODEL_PRICING[model] || MODEL_PRICING["default"];
  
  // Convert tokens to millions and calculate cost
  const inputCost = (inputTokens / 1000000) * pricing.input;
  const outputCost = (outputTokens / 1000000) * pricing.output;
  
  return inputCost + outputCost;
}

/**
 * Format cost for display
 * @param {number} cost - Cost in USD
 * @returns {string} - Formatted cost string
 */
export function formatCost(cost) {
  if (cost < 0.01) {
    return `<$0.01`;
  } else if (cost < 1) {
    return `$${cost.toFixed(3)}`;
  } else {
    return `$${cost.toFixed(2)}`;
  }
}

/**
 * Get model display name
 * @param {string} model - The model identifier
 * @returns {string} - Display name for the model
 */
export function getModelDisplayName(model) {
  const pricing = MODEL_PRICING[model];
  if (pricing) {
    return pricing.name;
  }
  // Fallback: format the model name
  return model?.replace(/[-_.]/g, " ").toUpperCase() || "Unknown Model";
}
