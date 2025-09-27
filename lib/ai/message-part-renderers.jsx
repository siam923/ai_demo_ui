// Import only the core UI building blocks we still use
import {
  TextPart,
  ReasoningPart,
  SourceDocumentPart,
  ErrorPart,
  SourcesInline,
  GenericTool,
  GenericDataPart,
} from "@/components/main/toolsUi";

// Message part renderers registry
const plannerToolTypes = new Set([
  "campaign_data_source",
  "campaign_channel",
]);

const stageLabels = {
  "tool-input-start": "Starting",
  "tool-input-delta": "Streaming",
  "tool-input-available": "Input ready",
  "tool-output-available": "Plan ready",
};

const PlannerToolPart = ({ part, stage }) => {
  const meta = part?.metadata || part?.meta || {};
  const label = meta.displayLabel || meta.label || part?.toolName || "Planner";
  const stageLabel = stageLabels[stage] || "Processing";
  const jsonText =
    part?.outputText ||
    part?.inputText ||
    part?.inputTextDelta ||
    part?.output?.text ||
    (Array.isArray(part?.output?.content)
      ? part.output.content
          .map((item) => (typeof item.text === "string" ? item.text : ""))
          .join("\n")
      : "");

  return (
    <div className="mt-2 rounded-lg border border-primary/30 bg-primary/5 p-3 text-xs text-primary-foreground/90">
      <div className="flex items-center justify-between text-[11px] uppercase tracking-wide text-primary">
        <span>{label}</span>
        <span>{stageLabel}</span>
      </div>
      {jsonText && (
        <pre className="mt-2 max-h-56 overflow-y-auto rounded-md border border-primary/20 bg-background p-2 text-left font-mono text-[11px] leading-relaxed text-foreground/80">
          {jsonText}
        </pre>
      )}
    </div>
  );
};

export const messagePartRenderers = {
  // Text parts with streaming support
  text: (part, props) => <TextPart part={part} props={props} />,

  // Reasoning parts with streaming support
  reasoning: (part, props) => <ReasoningPart part={part} props={props} />,

  // Custom data parts - these don't have streaming states
  "data-stream-init": () => null,
  "data-tool-progress": () => null,
  "data-image-progress": () => null,
  "data-image": () => null,
  "data-social-media": () => null,

  // Step boundaries - Don't render visible UI for step boundaries
  "step-start": () => null,

  // Source parts - compact grouped rendering, deduplicated by URL
  "source-url": (part, props) => {
    const messageParts = props?.messageParts || [];
    const firstSourceIndex = messageParts.findIndex((p) => p?.type === "source-url");
    if (firstSourceIndex === -1) return null;
    if (messageParts[firstSourceIndex] !== part) return null; // render only once for the first source

    // Gather and dedupe sources by URL (fallback to title)
    const allSources = messageParts
      .filter((p) => p?.type === "source-url")
      .map((p) => ({
        url: p?.url ?? p?.data?.url ?? "",
        title: p?.title ?? p?.data?.title ?? "",
      }))
      .filter((s) => s.url || s.title);

    const seen = new Set();
    const deduped = [];
    for (const s of allSources) {
      const key = (s.url || s.title).toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        deduped.push(s);
      }
    }

    if (deduped.length === 0) return null;

    return <SourcesInline sources={deduped} />;
  },

  "source-document": (part) => <SourceDocumentPart part={part} />,

  // Error handling - this is for tool parts with output-error state
  "output-error": (part) => <ErrorPart part={part} />,

  "tool-input-start": (part) => {
    if (!plannerToolTypes.has(part?.toolName)) return undefined;
    return <PlannerToolPart part={part} stage="tool-input-start" />;
  },

  "tool-input-delta": (part) => {
    if (!plannerToolTypes.has(part?.toolName)) return undefined;
    return <PlannerToolPart part={part} stage="tool-input-delta" />;
  },

  "tool-input-available": (part) => {
    if (!plannerToolTypes.has(part?.toolName)) return undefined;
    return <PlannerToolPart part={part} stage="tool-input-available" />;
  },

  "tool-output-available": (part) => {
    if (!plannerToolTypes.has(part?.toolName)) return undefined;
    return <PlannerToolPart part={part} stage="tool-output-available" />;
  },
};

// Generic renderers for dynamic parts
// Use a very simple UI for dynamic tools (e.g., MCP tools)
export const renderGenericToolPart = (part, type) => <GenericTool part={part} type={type} />;

// Data parts don't have streaming states
export const renderGenericDataPart = (part, type) => <GenericDataPart part={part} type={type} />;

// Utility to add new message part renderers
export const addMessagePartRenderer = (type, renderer) => {
  messagePartRenderers[type] = renderer;
};

// Utility to get all registered renderer types
export const getRegisteredRendererTypes = () => {
  return Object.keys(messagePartRenderers);
};

// Utility to check if a renderer exists for a type
export const hasRenderer = (type) => {
  return messagePartRenderers.hasOwnProperty(type);
};
