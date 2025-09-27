// Import the renderers and utilities from the extracted file
import {
  messagePartRenderers,
  renderGenericToolPart,
  renderGenericDataPart,
  addMessagePartRenderer,
  getRegisteredRendererTypes,
  hasRenderer,
} from "./message-part-renderers";

// Main part renderer function
export const renderMessagePart = (part, index, messageId, props) => {
  // Include part state and text length in key to ensure React detects streaming changes
  const key = `message-${messageId}-part-${index}`;
  const { type } = part;

  // Check if we have a specific renderer
  if (messagePartRenderers[type]) {
    const rendered = messagePartRenderers[type](part, props);

    if (rendered !== undefined) {
      // If renderer returns null, don't render anything
      if (rendered === null) {
        return null;
      }

      return <div key={key}>{rendered}</div>;
    }
  }

  // Handle dynamic tool parts
  if (type.startsWith("tool-")) {
    return <div key={key}>{renderGenericToolPart(part, type)}</div>;
  }

  // Fallback: detect likely dynamic tool parts (e.g., MCP) and render generic UI
  if (part && (part.toolName || part.state || part.tool)) {
    const inferredType = part.toolName || part.tool || type;
    return <div key={key}>{renderGenericToolPart(part, inferredType)}</div>;
  }

  // Handle dynamic data parts
  if (type.startsWith("data-")) {
    return <div key={key}>{renderGenericDataPart(part, type)}</div>;
  }

  // Production: return null for unknown parts
  return null;
};

// Re-export utilities for backward compatibility
export {
  addMessagePartRenderer,
  getRegisteredRendererTypes,
  hasRenderer,
  messagePartRenderers,
};
