export const StreamingIndicator = ({ className = "" }) => {
  return (
    <span 
      className={`inline-block w-0.5 h-5 bg-primary animate-pulse ml-1 ${className}`}
      aria-label="Streaming"
      style={{
        animation: 'blink 1s infinite'
      }}
    />
  );
};

// Variant for tool streaming (orange color) - positioned as overlay
export const ToolStreamingIndicator = ({ className = "" }) => {
  return (
    <div 
      className={`absolute -top-1 -right-1 w-0.5 h-4 bg-orange-500 ${className}`}
      aria-label="Tool streaming"
      style={{
        animation: 'blink 1s infinite'
      }}
    />
  );
}; 