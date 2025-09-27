import { ToolStreamingIndicator } from "@/components/main/streaming-indicator";

export const ToolWrapper = ({ children, part }) => {
  const isInputStreaming = part.state === "input-streaming";
  
  return (
    <div className="relative">
      {children}
      {isInputStreaming && <ToolStreamingIndicator />}
    </div>
  );
}; 