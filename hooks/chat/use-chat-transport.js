import { useRef, useEffect, useMemo } from 'react';
import { DefaultChatTransport } from 'ai';
import { mockChatFetch } from '@/lib/mock/mock-chat-responses';

const MOCK_CHAT_ENDPOINT = '/api/mock/chat';
const DEMO_ACCESS_TOKEN = 'demo-access-token';

export function useChatTransport({
  agent,
  chatId,
  chatConfig,
  selectedModelId,
  previousResponseId,
  mcpTools = [],
  connectedDataSources = [],
  connectedChannels = [],
  campaignBlueprint = null,
}) {
  // Create refs to store current values
  const configRef = useRef(chatConfig);
  const modelIdRef = useRef(selectedModelId);
  const responseIdRef = useRef(previousResponseId);
  const mcpToolsRef = useRef(mcpTools);
  const dataSourcesRef = useRef(connectedDataSources);
  const channelsRef = useRef(connectedChannels);
  const campaignBlueprintRef = useRef(campaignBlueprint);
  
  // Update refs whenever props change
  useEffect(() => {
    configRef.current = chatConfig;
  }, [chatConfig]);
  
  useEffect(() => {
    modelIdRef.current = selectedModelId;
  }, [selectedModelId]);
  
  useEffect(() => {
    responseIdRef.current = previousResponseId;
  }, [previousResponseId]);
  
  useEffect(() => {
    mcpToolsRef.current = Array.isArray(mcpTools) ? mcpTools : [];
  }, [mcpTools]);

  useEffect(() => {
    dataSourcesRef.current = Array.isArray(connectedDataSources)
      ? connectedDataSources
      : [];
  }, [connectedDataSources]);

  useEffect(() => {
    channelsRef.current = Array.isArray(connectedChannels)
      ? connectedChannels
      : [];
  }, [connectedChannels]);

  useEffect(() => {
    campaignBlueprintRef.current = campaignBlueprint || null;
  }, [campaignBlueprint]);
  
  // Memoize the transport creation to prevent unnecessary re-renders
  const transport = useMemo(() => {
    if (!agent) {
      return null;
    }

    const headers = { accesstoken: DEMO_ACCESS_TOKEN };

    return new DefaultChatTransport({
      api: MOCK_CHAT_ENDPOINT,
      headers,
      fetch: (...args) => mockChatFetch(...args),
      prepareSendMessagesRequest: ({ messages, body, trigger, messageId }) => {
        const lastMessage = messages[messages.length - 1];
        
        // Get current values from refs at request time
        const currentConfig = configRef.current;
        const currentModelId = modelIdRef.current;
        const currentResponseId = responseIdRef.current;
        const currentMcpTools = mcpToolsRef.current;
        const currentDataSources = dataSourcesRef.current;
        const currentChannels = channelsRef.current;
        const currentCampaignBlueprint = campaignBlueprintRef.current;
        
        return {
          api: MOCK_CHAT_ENDPOINT,
          body: {
            ...body,
            id: chatId,
            modelId: currentModelId,
            message: lastMessage,
            ...(currentConfig.store && { previousResponseId: currentResponseId }),
            memory: currentConfig.memory,
            store: currentConfig.store,
            chatType: currentConfig.visibilityType,
            isReadOnly: currentConfig.isReadOnly,
            mcpTools: Array.isArray(currentMcpTools) ? currentMcpTools : [],
            trigger,
            messageId,
            team: "AI_BUDDY_DEMO",
            businessApplication: "AI_BUDDY_DEMO",
            module: "ai_buddy_demo",
            marketingContext: {
              dataSources: Array.isArray(currentDataSources)
                ? currentDataSources
                : [],
              channels: Array.isArray(currentChannels) ? currentChannels : [],
              campaignBlueprint: currentCampaignBlueprint,
            },
            // mcpTools - to implement from config
          },
        };
      },
    });
  }, [agent, chatId]);

  return transport;
} 