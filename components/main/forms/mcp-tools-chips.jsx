"use client";

import { memo } from "react";
import { Sparkles, ToolCaseIcon } from "lucide-react";
import { getMcpToolById } from "@/lib/ai/mcp-tools";

function PureMcpToolsChips({ tools = [] }) {
  const enabledTools = Array.isArray(tools) ? tools : [];
  if (enabledTools.length === 0) return null;

  return (
    <div className="hidden md:flex items-center gap-1 max-w-[70%]">
      {enabledTools.map((toolId) => {
        const tool = getMcpToolById(toolId);
        if (!tool) return null;
        return (
          <div
            key={toolId}
            className="flex items-center gap-1 text-xs rounded-full border border-primary px-2 py-1"
          >
            <ToolCaseIcon size={12} />
            <span className="truncate" title={tool.name}>
              {tool.name.toLowerCase()}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export const McpToolsChips = memo(PureMcpToolsChips, (prev, next) => {
  const prevArr = prev.tools || [];
  const nextArr = next.tools || [];
  if (prevArr.length !== nextArr.length) return false;
  const prevSet = new Set(prevArr);
  for (const id of nextArr) if (!prevSet.has(id)) return false;
  return true;
});
