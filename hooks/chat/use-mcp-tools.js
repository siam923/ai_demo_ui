"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getStorageItem, setStorageItem } from "@/lib/storage-utils";

export function useMcpTools(chatId, initial = []) {
  const storageKey = useMemo(() => `chat-mcp-tools-${chatId || "default"}`, [chatId]);

  // To avoid hydration mismatch: initialize from props only; hydrate from storage after mount
  const [mcpTools, setMcpToolsState] = useState(() => (Array.isArray(initial) ? [...initial] : []));

  // Track whether we've loaded from storage to avoid overwriting saved values pre-hydration
  const hasLoadedFromStorageRef = useRef(false);

  // Load from localStorage after mount or when storageKey changes
  useEffect(() => {
    hasLoadedFromStorageRef.current = false;
    const saved = getStorageItem(storageKey);
    if (Array.isArray(saved?.mcpTools)) {
      setMcpToolsState(saved.mcpTools);
    } else if (Array.isArray(saved)) {
      // backward compatibility if plain array was saved
      setMcpToolsState(saved);
    }
    hasLoadedFromStorageRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  // Persist on change, but only after we've attempted to load from storage
  useEffect(() => {
    if (!hasLoadedFromStorageRef.current) return;
    setStorageItem(storageKey, { mcpTools });
  }, [mcpTools, storageKey]);

  const setMcpTools = useCallback((next) => {
    setMcpToolsState((prev) => {
      const resolved = typeof next === "function" ? next(prev) : next;
      return Array.isArray(resolved) ? [...resolved] : [];
    });
  }, []);

  const toggleMcpTool = useCallback((toolId) => {
    setMcpToolsState((prev) =>
      prev.includes(toolId) ? prev.filter((t) => t !== toolId) : [...prev, toolId]
    );
  }, []);

  return { mcpTools, setMcpTools, toggleMcpTool };
}


