"use client";

import { useChat } from "@ai-sdk/react";
import { useState, useCallback, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { generateUUID, fetchWithErrorHandlers } from "@/lib/utils";
import { MultimodalInput } from "./forms/multimodal-input";
import { Messages } from "./messages";

import { ChatHeader } from "./structure/chat-header";
// import { DataStreamHandler } from "./data-stream-handler";
import { toast } from "sonner";
import { HISTORY_QUERY_KEYS } from "@/hooks/query/useHistory";
import { useChatConfig } from "@/hooks/chat/use-chat-config";
import { useChatTransport } from "@/hooks/chat/use-chat-transport";
import { messageMetadataSchema } from "@/schemas/ai-sdk.schemas";
import { useDataStream } from "../providers/data-stream-provider";
import { useMcpTools } from "@/hooks/chat/use-mcp-tools";
import { useExternalDataSources } from "@/hooks/chat/use-external-data-sources";

export function Chat({
  id,
  initialMessages,
  initialChatModel,
  isReadonly,
  autoResume,
  // Direct props instead of from store
  apiEndpoint,
  session,
  agent,
  visibilityType: initialVisibilityType = "PUBLIC",
  isReadOnly: initialIsReadOnly = false,
}) {
  const queryClient = useQueryClient();
  const { setDataStream } = useDataStream();
  const [input, setInput] = useState("");

  // State management
  const [chatConfig, updateChatConfig] = useChatConfig({
    chatId: id,
    visibilityType: initialVisibilityType,
    isReadOnly: initialIsReadOnly,
    memory: true,
    store: false,
  });

  const [selectedModelId, setSelectedModelId] = useState(initialChatModel);
  const [previousResponseId, setPreviousResponseId] = useState(null);
  const [attachments, setAttachments] = useState([]);
  // Independent MCP tools state scoped to chat
  const { mcpTools, setMcpTools, toggleMcpTool } = useMcpTools(id, []);

  const {
    loading: dataSourcesLoading,
    error: dataSourcesError,
    dataSources: availableDataSources,
    channels: availableChannels,
    selectedDataSourceIds,
    selectedChannelIds,
    selectedDataSources,
    selectedChannels,
    blueprint: campaignBlueprint,
    toggleDataSource,
    toggleChannel,
  } = useExternalDataSources(id);

  // Handlers
  const handleModelChange = useCallback((modelId) => {
    setSelectedModelId(modelId);
  }, []);

  // handleConfigChange is defined after we compute isConfigLocked

  // Create transport using custom hook
  const transport = useChatTransport({
    apiEndpoint,
    session,
    agent,
    chatId: id,
    chatConfig,
    selectedModelId,
    previousResponseId,
    mcpTools,
    connectedDataSources: selectedDataSources,
    connectedChannels: selectedChannels,
    campaignBlueprint,
  });

  // AI SDK Chat hook
  const {
    messages,
    setMessages,
    sendMessage,
    status,
    stop,
    regenerate,
    error,
  } = useChat({
    id,
    messages: initialMessages,
    generateId: generateUUID,
    experimental_throttle: 100,
    transport,
    messageMetadataSchema,
    onData: (dataPart) => {
      setDataStream((ds) => (ds ? [...ds, dataPart] : []));
    },
    onFinish: ({ message }) => {
      const responseId =
        message?.metadata?.providerMetadata?.openai?.responseId;
      if (responseId) {
        setPreviousResponseId(responseId);
      }

      queryClient.invalidateQueries({
        queryKey: HISTORY_QUERY_KEYS.byAgent(agent?.slug),
      });
    },
    onError: (error) => {
      console.error("Chat error:", error);
      toast.error(error.message || "An error occurred during the chat");
    },
  });

  // Derived state
  const isConfigLocked = !!(
    (id && initialMessages?.length > 0) ||
    messages?.length > 0
  );

  const isArtifactVisible = false

  // Chat config becomes read-only after first message
  const handleConfigChange = useCallback(
    (newConfig) => {
      if (!isConfigLocked) {
        updateChatConfig(newConfig);
      } else {
        console.warn(
          "Cannot change chat configuration after messages have been sent"
        );
        toast.warning("Chat settings are locked after the first message");
      }
    },
    [updateChatConfig, isConfigLocked]
  );

  return (
    <div className="flex flex-col min-w-0 h-dvh bg-background">
      <ChatHeader
        session={session}
        chatId={id}
        agent={agent}
        isReadonly={isReadonly}
        chatConfig={chatConfig}
        onConfigChange={handleConfigChange}
        isConfigLocked={isConfigLocked}
        selectedModelId={selectedModelId}
        onModelChange={handleModelChange}
      />

      <Messages
        chatId={id}
        status={status}
        messages={messages}
        setMessages={setMessages}
        regenerate={regenerate}
        isReadonly={isReadonly}
        isArtifactVisible={isArtifactVisible}
        agent={agent}
        token={session?.accessToken}
      />

      <form className="flex flex-col mx-auto px-4 bg-background  gap-2 w-full md:max-w-3xl">
        {!isReadonly && (
          <MultimodalInput
            chatId={id}
            input={input}
            setInput={setInput}
            status={status}
            stop={stop}
            attachments={attachments}
            setAttachments={setAttachments}
            messages={messages}
            setMessages={setMessages}
            sendMessage={sendMessage}
            agent={agent}
            selectedVisibilityType={chatConfig.visibilityType}
            session={session}
            chatConfig={chatConfig}
            onConfigChange={handleConfigChange}
            enabledMcpTools={mcpTools}
            onMcpToolsChange={(next) => setMcpTools(next)}
            availableDataSources={availableDataSources}
            availableChannels={availableChannels}
            selectedDataSourceIds={selectedDataSourceIds}
            selectedChannelIds={selectedChannelIds}
            onToggleDataSource={toggleDataSource}
            onToggleChannel={toggleChannel}
            dataSourcesLoading={dataSourcesLoading}
            dataSourcesError={dataSourcesError}
          />
        )}
      </form>
        <p className="text-xs text-muted-foreground text-center my-1">
          Markopolo demo AI streaming interface
        </p>
      
    </div>
  );
}
