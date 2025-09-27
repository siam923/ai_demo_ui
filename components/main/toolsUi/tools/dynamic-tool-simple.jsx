import { TextShimmer } from "@/components/custom/ui/TextShimmer";
import { PlugZap } from "lucide-react";

function toDisplayName(rawTypeOrName) {
  if (!rawTypeOrName) return "Tool";
  const stripped = rawTypeOrName.startsWith("tool-")
    ? rawTypeOrName.slice(5)
    : rawTypeOrName;
  return stripped
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (l) => l.toUpperCase());
}

export const DynamicToolSimple = ({ part = {}, type = "tool" }) => {
  const isLoading = part.state === "input-streaming" || part.state === "input-available";
  const displayName = toDisplayName(part.toolName || type);

  return (
    <div className="flex items-center gap-2 text-muted-foreground">
      <PlugZap className="h-4 w-4" />
      {isLoading ? (
        <TextShimmer className="text-xs" duration={1.6} spread={1.4}>
          {displayName}
        </TextShimmer>
      ) : (
        <span className="text-xs">{displayName}</span>
      )}
    </div>
  );
};


