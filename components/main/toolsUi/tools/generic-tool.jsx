import { ToolStreamingIndicator } from "@/components/main/streaming-indicator";

export const GenericTool = ({ part, type }) => {
  const toolName = type.replace("tool-", "");
  const isInputStreaming = part.state === "input-streaming";
  const isInputAvailable = part.state === "input-available";
  const isOutputAvailable = part.state === "output-available";
  const isOutputError = part.state === "output-error";

  // Get user-friendly tool display name
  const getToolDisplayName = (name) => {
    const toolNames = {
      'web_search': 'Web Search',
      'code_search': 'Code Search',
      'file_read': 'File Reader',
      'research': 'Research',
      'analysis': 'Analysis',
      'calculator': 'Calculator',
      'database': 'Database Query',
      'api_call': 'API Call',
    };
    return toolNames[name] || name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  // Get status message based on state
  const getStatusMessage = () => {
    switch (part.state) {
      case "input-streaming":
        return `Preparing ${getToolDisplayName(toolName).toLowerCase()}...`;
      case "input-available":
        return `Analyzing with ${getToolDisplayName(toolName)}...`;
      case "output-available":
        return `${getToolDisplayName(toolName)} completed`;
      case "output-error":
        return `${getToolDisplayName(toolName)} failed`;
      default:
        return `${getToolDisplayName(toolName)} in progress...`;
    }
  };

  // Get appropriate icon based on tool and state
  const getStatusIcon = () => {
    if (isOutputError) return "❌";
    if (isOutputAvailable) return "✅";
    if (isInputStreaming || isInputAvailable) {
      // Tool-specific icons
      const toolIcons = {
        'web_search': '🔍',
        'code_search': '💻',
        'file_read': '📄',
        'research': '🔬',
        'analysis': '📊',
        'calculator': '🧮',
        'database': '🗄️',
        'api_call': '🌐',
      };
      return toolIcons[toolName] || '⚙️';
    }
    return '⚙️';
  };

  // Get status color
  const getStatusColor = () => {
    if (isOutputError) return "text-red-600 bg-red-50 border-red-200";
    if (isOutputAvailable) return "text-green-600 bg-green-50 border-green-200";
    if (isInputStreaming || isInputAvailable) return "text-blue-600 bg-blue-50 border-blue-200";
    return "text-gray-600 bg-gray-50 border-gray-200";
  };

  return (
    <div className={`p-3 border rounded-lg relative transition-all duration-200 ${getStatusColor()}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">{getStatusIcon()}</span>
        <div className="flex-1">
          <div className="font-medium text-sm">{getToolDisplayName(toolName)}</div>
          <div className="text-xs opacity-75">{getStatusMessage()}</div>
        </div>
        {(isInputStreaming || isInputAvailable) && (
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-current rounded-full animate-pulse"></div>
            <div className="w-2 h-2 bg-current rounded-full animate-pulse delay-75"></div>
            <div className="w-2 h-2 bg-current rounded-full animate-pulse delay-150"></div>
          </div>
        )}
      </div>

      {/* Show simplified output for completed tools */}
      {isOutputAvailable && part.output && (
        <div className="mt-2 p-2 bg-white/50 rounded text-xs">
          <div className="font-medium mb-1">Result:</div>
          <div className="text-gray-700 line-clamp-3">
            {typeof part.output === 'string' 
              ? part.output.substring(0, 150) + (part.output.length > 150 ? '...' : '')
              : `${getToolDisplayName(toolName)} completed successfully`
            }
          </div>
        </div>
      )}

      {/* Show error message for failed tools */}
      {isOutputError && (
        <div className="mt-2 p-2 bg-white/50 rounded text-xs">
          <div className="font-medium mb-1">Error:</div>
          <div className="text-red-700">
            {part.errorText || `Failed to execute ${getToolDisplayName(toolName).toLowerCase()}`}
          </div>
        </div>
      )}

      {/* Debug info - only visible in development */}
      {process.env.NODE_ENV === 'development' && (
        <details className="mt-2">
          <summary className="text-xs cursor-pointer opacity-50 hover:opacity-75">
            Debug Info
          </summary>
          <div className="mt-1 p-2 bg-black/5 rounded text-xs font-mono">
            <div><strong>State:</strong> {part.state || "unknown"}</div>
            {part.input && (
              <div className="mt-1">
                <strong>Input:</strong> {JSON.stringify(part.input, null, 2)}
              </div>
            )}
            {part.output && (
              <div className="mt-1">
                <strong>Output:</strong> {JSON.stringify(part.output, null, 2)}
              </div>
            )}
          </div>
        </details>
      )}

      {/* Streaming indicator for legacy support */}
      {isInputStreaming && <ToolStreamingIndicator />}
    </div>
  );
}; 