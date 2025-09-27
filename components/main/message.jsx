"use client";

import cx from "classnames";
import { AnimatePresence, motion } from "framer-motion";
import { useState, useCallback, memo } from "react";
import { SparklesIcon } from "lucide-react";
import { MessageActions } from "./message-actions";

import { cn } from "@/lib/utils";
import { MessageEditor } from "./forms/message-editor";
import { PreviewAttachment } from "./forms/preview-attachment";
import { renderMessagePart } from "@/lib/ai/message-parts-renderer";
import { useDataStream } from "../providers/data-stream-provider";

const PurePreviewMessage = ({
  chatId,
  message,
  isLoading,
  setMessages,
  regenerate,
  showIcon = true,
  isReadonly,
  requiresScrollPadding,
  session,
}) => {
  // Debug log to verify optimization is working
  // if (process.env.NODE_ENV === 'development') {
  //   console.log(`🔄 PreviewMessage rerender for message ${message.id || 'unknown'} - role: ${message.role}`);
  // }

  const [mode, setMode] = useState("view"); // 'view' | 'edit'

  const renderIcon = message.role === "assistant" && showIcon;
  const renderSpacing = message.role === "assistant" && !showIcon;

  // Separate file parts from other parts - removed useMemo to ensure fresh calculation during streaming
  const parts = message.parts || [];
  const fileParts = parts.filter(part => part.type === "file");
  const messageParts = parts.filter(part => part.type !== "file");

  const handleModeChange = useCallback((newMode) => {
    setMode(newMode);
  }, []);

  useDataStream();

  // Props to pass to part renderers
  const partProps = {
    message,
    isLoading,
    isReadonly,
    setMode: handleModeChange,
    setMessages,
    regenerate,
    token: session?.accessToken,
    messageParts, // Pass all message parts for checking tool completion
  };

  // Edit mode
  if (mode === "edit") {
    return (
      <AnimatePresence>
        <motion.div
          data-testid={`message-${message?.role}`}
          className="w-full mx-auto max-w-3xl px-4 group/message"
          initial={{ y: 5, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          data-role={message.role}
        >
          <div className="flex gap-4 w-full">
            {renderSpacing && <div className="size-8 shrink-0" />}
            <div className="flex flex-row gap-2 items-start w-full">
              <div className="size-8" />
              <MessageEditor
                key={message.id}
                message={message}
                setMode={handleModeChange}
                setMessages={setMessages}
                regenerate={regenerate}
              />
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        data-testid={`message-${message?.role}`}
        className="w-full mx-auto max-w-3xl px-4 group/message"
        initial={{ y: 5, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        data-role={message.role}
      >
        <div
          className={cn(
            "flex gap-4 w-full group-data-[role=user]/message:ml-auto group-data-[role=user]/message:max-w-2xl group-data-[role=user]/message:w-fit"
          )}
        >
          {renderIcon && (
            <div className="size-8 flex items-center rounded-full justify-center ring-1 shrink-0 ring-border bg-background">
              <div className="translate-y-px">
                <SparklesIcon size={14} />
              </div>
            </div>
          )}
          {/* {renderSpacing && <div className="size-8 shrink-0" />} */}

          <div
            className={cn("flex flex-col gap-4 w-full ", {
              "min-h-96": message.role === "assistant" && requiresScrollPadding,
            })}
          >
            {/* File attachments */}
            {fileParts.length > 0 && (
              <div
                data-testid="message-files"
                className={cn("flex flex-row gap-2", {
                  "justify-end": message.role === "user",
                  "justify-start": message.role === "assistant",
                })}
              >
                {fileParts.map((filePart, index) => (
                  <PreviewAttachment
                    key={filePart.url}
                    attachment={{
                      name: filePart.filename ?? "file",
                      contentType: filePart.mediaType,
                      url: filePart.url,
                    }}
                  />
                ))}
              </div>
            )}

            {/* Message parts */}
            {messageParts.map((part, index) => 
              renderMessagePart(part, index, message.id, partProps)
            )}

            {/* Message actions */}
            {!isReadonly && (
              <MessageActions
                key={`action-${message.id}`}
                chatId={chatId}
                message={message}
                isLoading={isLoading}
              />
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

// Memoize the PreviewMessage component to prevent unnecessary rerenders
export const PreviewMessage = memo(PurePreviewMessage, (prevProps, nextProps) => {
  // Only rerender if these specific props change
  return (
    prevProps.chatId === nextProps.chatId &&
    prevProps.message === nextProps.message && // Reference equality - AI SDK should provide stable references
    prevProps.isLoading === nextProps.isLoading &&
    prevProps.showIcon === nextProps.showIcon &&
    prevProps.isReadonly === nextProps.isReadonly &&
    prevProps.requiresScrollPadding === nextProps.requiresScrollPadding &&
    prevProps.setMessages === nextProps.setMessages &&
    prevProps.regenerate === nextProps.regenerate
  );
});


