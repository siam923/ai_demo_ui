export const GENERAL_AGENT = {
  slug: "general",
  name: "Data AI",
  description:
    "Multi-purpose AI assistant that has power to research data from web and other sources",
  icon: "🤖",
  color: "bg-cyan-500",
  api_endpoint: "/api/askai/general/chat",
  supported_models: [
    "gpt-4.1",
    "gpt-4.1-mini",
    "gpt-5",
    "gpt-5-mini",
    "claude-sonnet-4-20250514",
  ],
  default_model: "gpt-4.1-mini",
  features: ["General Q&A", "Research", "Writing Assistance"],
  category: "General",
  is_active: true,
  mcpTools: ["calculator"],
};

export function getDefaultAgent() {
  return GENERAL_AGENT;
}

