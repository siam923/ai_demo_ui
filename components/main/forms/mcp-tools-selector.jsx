"use client";

import { memo, useCallback } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { SlidersHorizontal } from "lucide-react";
import { MCP_TOOLS } from "@/lib/ai/mcp-tools";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

function PureMcpToolsSelector({ mcpTools = [], onChange }) {
  const handleToggle = useCallback(
    (toolId, checked) => {
      onChange?.((prev) => {
        const prevArr = Array.isArray(prev) ? prev : [];
        if (checked) {
          return prevArr.includes(toolId) ? prevArr : [...prevArr, toolId];
        }
        return prevArr.filter((id) => id !== toolId);
      });
    },
    [onChange]
  );

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative rounded-md p-[7px] h-fit dark:border-zinc-700 hover:dark:bg-zinc-900 hover:bg-zinc-200"
          data-testid="mcp-tools-button"
        >
          <SlidersHorizontal size={14} />
          {Array.isArray(mcpTools) && mcpTools.length > 0 && (
            <span className="absolute -top-1 -right-1 text-[10px] leading-none px-1.5 py-0.5 rounded-full bg-primary text-primary-foreground">
              {mcpTools.length}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 p-0">
        <div className="px-3 py-2">
          <div className="text-sm font-medium">MCP tools</div>
          <div className="text-xs text-muted-foreground">Select tools available for this chat. You can change these anytime.</div>
        </div>
        <Separator />
        <div className="max-h-72 overflow-y-auto py-1">
          {MCP_TOOLS.map((tool) => (
            <div
              key={tool.id}
              className="flex items-center justify-between px-3 py-2 hover:bg-muted/50"
            >
              <div className="flex items-center gap-2">
                <span className="text-base" aria-hidden>
                  {tool.emoji}
                </span>
                <span className="text-sm">{tool.name}</span>
              </div>
              <Switch
                checked={mcpTools.includes(tool.id)}
                onCheckedChange={(checked) => handleToggle(tool.id, checked)}
                aria-label={`Enable ${tool.name}`}
              />
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export const McpToolsSelector = memo(PureMcpToolsSelector, (prev, next) => {
  if (prev.mcpTools?.length !== next.mcpTools?.length) return false;
  // If lengths equal, shallow-compare contents
  const prevSet = new Set(prev.mcpTools || []);
  const nextSet = new Set(next.mcpTools || []);
  if (prevSet.size !== nextSet.size) return false;
  for (const id of prevSet) if (!nextSet.has(id)) return false;
  return true;
});


