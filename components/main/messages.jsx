import { PreviewMessage } from "./message";
import { Overview } from "./overview";

import { useMessages } from "@/hooks/chat/use-messages";
import { motion } from "framer-motion";
import { ThinkingMessage } from "./thinking-message";
import { memo } from "react";
import { useDataStream } from "@/components/providers/data-stream-provider";
import equal from "fast-deep-equal";

function PureMessages({
  chatId,
  status,
  messages,
  setMessages,
  regenerate,
  agent,
  isReadonly,
  isArtifactVisible,
  session,
}) {
  // Debug log to verify optimization is working
  // if (process.env.NODE_ENV === 'development') {
  //   console.log(`🔄 Messages component rerender - chatId: ${chatId}, messages count: ${messages.length}, status: ${status}`);
  // }

  const {
    containerRef: messagesContainerRef,
    endRef: messagesEndRef,
    isAtBottom,
    isUserScrolling,
    onViewportEnter,
    onViewportLeave,
    hasSentMessage,
  } = useMessages({
    chatId,
    status,
    // messages,
  });

  useDataStream();

  // Function to determine if we should show the icon
  const shouldShowIcon = (index) => {
    if (index === 0) return true; // Always show icon for first message
    // Don't show icon if previous message is from same role
    return messages[index].role !== messages[index - 1].role;
  };

  return (
    <div
      ref={messagesContainerRef}
      className="flex flex-col min-w-0 gap-6 flex-1 overflow-y-auto pt-4"
    >
      
      {messages.length === 0 && <Overview agent={agent} />}

      {messages.map((message, index) => (
        <PreviewMessage
          key={message.id || index}
          chatId={chatId}
          message={message}
          isLoading={status === "streaming" && messages.length - 1 === index}
          setMessages={setMessages}
          regenerate={regenerate}
          showIcon={shouldShowIcon(index)}
          isReadonly={isReadonly}
          requiresScrollPadding={
            hasSentMessage && index === messages.length - 1
          }
          session={session}
        />
      ))}

      {status === "submitted" &&
        messages.length > 0 &&
        messages[messages.length - 1].role === "user" && <ThinkingMessage />}

      <motion.div
        ref={messagesEndRef}
        className="shrink-0 min-w-[24px] min-h-[24px]"
        onViewportLeave={onViewportLeave}
        onViewportEnter={onViewportEnter}
      />
      
      {/* Scroll indicator when not at bottom (like ChatGPT) */}
      {!isAtBottom && !isUserScrolling && messages.length > 0 && (
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          className="fixed bottom-32 left-1/2 transform -translate-x-1/2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full px-4 py-2 shadow-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors z-10"
          onClick={() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          ↓ Scroll to bottom
        </motion.button>
      )}
    </div>
  );
}

// Memoize the Messages component to prevent unnecessary rerenders
export const Messages = memo(PureMessages, (prevProps, nextProps) => {
  if (prevProps.isArtifactVisible && nextProps.isArtifactVisible) return true;
  if (prevProps.status !== nextProps.status) return false;
  if (prevProps.messages.length !== nextProps.messages.length) return false;
  if (!equal(prevProps.messages, nextProps.messages)) return false;
  // if (!equal(prevProps.votes, nextProps.votes)) return false;
    // prevProps.chatId === nextProps.chatId &&
    // prevProps.status === nextProps.status &&
    // prevProps.messages === nextProps.messages && // Reference equality check (AI SDK should provide stable references)
    // prevProps.isReadonly === nextProps.isReadonly &&
    // prevProps.agent === nextProps.agent &&
    // prevProps.setMessages === nextProps.setMessages &&
    // prevProps.regenerate === nextProps.regenerate
  // );
  return false;
});
