"use client";

import cx from "classnames";
import { useRef, useEffect, useState, useCallback, memo } from "react";
import { toast } from "sonner";
import { useLocalStorage, useWindowSize } from "usehooks-ts";
import { AnimatePresence, motion } from "framer-motion";
import equal from "fast-deep-equal";

import {
  ArrowUpIcon,
  CircleStop as StopIcon,
  Paperclip,
  ArrowDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useScrollToBottom } from "@/hooks/chat/use-scroll-to-bottom";
import { PreviewAttachment } from "./preview-attachment";
import { AnimatedPreviewAttachment } from "./animated-preview-attachment";
import { SuggestedActions } from "./suggested-actions";
import { DragDropOverlay } from "./drag-drop-overlay";
import { FileUploadTooltip } from "./file-upload-tooltip";
import { FilesApi } from "@/api/storage/files-api";
import { McpToolsSelector } from "./mcp-tools-selector";
import { McpToolsChips } from "./mcp-tools-chips";
import { OrchestrationPlannerSheet } from "./orchestration-planner-sheet";

// Helper function to check if a file is an image
const isImageFile = (file) => {
  return file.type && file.type.startsWith('image/');
};

// Helper function to check if a file is a PDF
const isPdfFile = (file) => {
  return file.type === 'application/pdf';
};

// Helper function to check if a file type is supported
const isSupportedFileType = (file) => {
  return isImageFile(file) || isPdfFile(file);
};

// Helper function to convert PDF files to Data URLs
// This can be extended in the future to support other document types
const convertPdfsToDataURLs = async (files) => {
  return Promise.all(
    files.map(
      file =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            resolve({
              type: 'file',
              filename: file.name,
              mediaType: file.type,
              url: reader.result, // Data URL
            });
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        }),
    ),
  );
};

const humanizeLabel = (text = "") =>
  text
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const formatMetricValue = (value) => {
  if (typeof value === "number") {
    return value.toLocaleString();
  }
  return value;
};

function PureMultimodalInput({
  chatId,
  input,
  setInput,
  status,
  stop,
  attachments,
  setAttachments,
  messages,
  setMessages,
  sendMessage,
  className,
  selectedVisibilityType,
  session,
  chatConfig,
  onConfigChange,
  onMcpToolsChange,
  enabledMcpTools = [],
  availableDataSources = [],
  availableChannels = [],
  selectedDataSourceIds = [],
  selectedChannelIds = [],
  onToggleDataSource,
  onToggleChannel,
  dataSourcesLoading = false,
  dataSourcesError = null,
}) {
  const textareaRef = useRef(null);
  const { width } = useWindowSize();
  const [isDragging, setIsDragging] = useState(false);
  const dragCounter = useRef(0);

  useEffect(() => {
    if (textareaRef.current) {
      adjustHeight();
    }
  }, []);

  const adjustHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${
        textareaRef.current.scrollHeight + 2
      }px`;
    }
  };

  const resetHeight = useCallback(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = '98px';
    }
  }, []);

  const [localStorageInput, setLocalStorageInput] = useLocalStorage(
    "input",
    ""
  );

  useEffect(() => {
    if (textareaRef.current) {
      const domValue = textareaRef.current.value;
      // Prefer DOM value over localStorage to handle hydration
      const finalValue = domValue || localStorageInput || "";
      setInput(finalValue);
      adjustHeight();
    }
    // Only run once after hydration
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setLocalStorageInput(input);
  }, [input, setLocalStorageInput]);

  const connectedSourcesCount = selectedDataSourceIds?.length || 0;
  const connectedChannelsCount = selectedChannelIds?.length || 0;
  const hasActivationPlan = connectedSourcesCount > 0 && connectedChannelsCount > 0;

  const handleInput = (event) => {
    setInput(event.target.value);
    adjustHeight();
  };

  const fileInputRef = useRef(null);
  const [uploadQueue, setUploadQueue] = useState([]);
  const [dataUrlFiles, setDataUrlFiles] = useState([]); // For document files (PDFs, future: DOCX, XLSX, etc.) converted to Data URLs

  const handleGeneratePlan = useCallback(() => {
    if (!hasActivationPlan) {
      toast.warning("Connect at least one data source and channel to generate a plan.");
      return;
    }

    if (status !== "ready" && status !== "error") {
      toast.error("Please wait for the current response to finish before generating a plan.");
      return;
    }

    const selectedSources = (availableDataSources || []).filter((source) =>
      selectedDataSourceIds.includes(source.id)
    );
    const selectedChannelList = (availableChannels || []).filter((channel) =>
      selectedChannelIds.includes(channel.id)
    );

    const sourceLabels = selectedSources.map((source) => source.name).join(", ");
    const channelLabels = selectedChannelList.map((channel) => channel.name).join(", ");

    const plannerPrompt = `Generate an omnichannel campaign plan using data sources: ${
      sourceLabels || "(none)"
    } and channels: ${channelLabels || "(none)"}. Stream one JSON payload per data source with recommended triggers, audiences, and guardrails.`;

    sendMessage(
      {
        role: "user",
        parts: [
          {
            type: "text",
            text: plannerPrompt,
          },
        ],
      },
      {
        body: {
          intent: "campaign_plan",
        },
      }
    );

  }, [
    hasActivationPlan,
    status,
    availableDataSources,
    selectedDataSourceIds,
    availableChannels,
    selectedChannelIds,
    sendMessage,
  ]);

  const submitForm = useCallback(() => {
    if (chatId) {
      window.history.replaceState({}, "", `/chat/${chatId}`);
    }

    // Handle submit logic directly here
    if (!input.trim() && attachments.length === 0 && dataUrlFiles.length === 0) return;

    const messageData = {
      role: 'user',
      parts: [
        // Include uploaded image files
        ...attachments.map((attachment) => ({
          type: 'file',
          url: attachment.url,
          filename: attachment.name,
          mediaType: attachment.contentType,
        })),
        // Include data URL files (PDFs and future document types)
        ...dataUrlFiles,
        {
          type: 'text',
          text: input,
        },
      ],
    };

    const options = attachments.length > 0 
      ? {
          body: {
            fileIds: attachments
              .filter(attachment => attachment._id)
              .map(attachment => attachment._id),
          },
        }
      : {};

    sendMessage(messageData, options);

    // Clear form
    setInput("");
    setAttachments([]);
    setDataUrlFiles([]);
    setLocalStorageInput("");
    resetHeight();

    if (width && width > 768) {
      textareaRef.current?.focus();
    }
  }, [
    input,
    attachments,
    dataUrlFiles,
    sendMessage,
    setInput,
    setAttachments,
    setDataUrlFiles,
    setLocalStorageInput,
    width,
    chatId,
  ]);

  const uploadFile = async (file) => {
    try {
      const response = await FilesApi.uploadFileS3({
        fileName: file.name,
        file: file,
        token: session?.accessToken,
      });

      if (response && response.fileUrl) {
        // Map the response to match what PreviewAttachment expects
        return {
          url: response.fileUrl,
          name: response.fileName,
          contentType: `${file.type}` || `image/${response.fileType}`,
          // Store additional metadata for reference
          _id: response._id,
          fileId: response.fileId,
          platform: response.platform,
          s3Key: response.s3Key,
          purpose: response.purpose,
          fileSize: response.fileSize,
        };
      }
      
      throw new Error('Upload failed - no file URL received');
    } catch (error) {
      console.error('File upload error:', error);
      toast.error(error.message || 'Failed to upload file, please try again!');
      return null;
    }
  };

  const handleFileChange = useCallback(
    async (event) => {
      const files = Array.from(event.target.files || []);
      
      // Separate supported and unsupported files
      const supportedFiles = files.filter(isSupportedFileType);
      const unsupportedFiles = files.filter(file => !isSupportedFileType(file));

      // Show error for unsupported files
      if (unsupportedFiles.length > 0) {
        const unsupportedFileNames = unsupportedFiles.map(file => file.name).join(', ');
        const fileTypes = unsupportedFiles.map(file => file.type || 'unknown').join(', ');
        
        console.log(`Unsupported file types: ${fileTypes} for files: ${unsupportedFileNames}`);
        toast.error(`File type not supported yet: ${unsupportedFileNames}. Currently only images and PDF files are supported. More file types coming soon!`);
      }

      if (supportedFiles.length === 0) return;

      // Separate images from PDFs
      const imageFiles = supportedFiles.filter(isImageFile);
      const pdfFiles = supportedFiles.filter(isPdfFile);

      // Handle image files (upload to server)
      if (imageFiles.length > 0) {
        setUploadQueue(imageFiles.map((file) => file.name));

        try {
          const uploadPromises = imageFiles.map((file) => uploadFile(file));
          const uploadedAttachments = await Promise.all(uploadPromises);
          const successfullyUploadedAttachments = uploadedAttachments.filter(
            (attachment) => attachment !== null,
          );

          setAttachments((currentAttachments) => [
            ...currentAttachments,
            ...successfullyUploadedAttachments,
          ]);
        } catch (error) {
          console.error('Error uploading image files!', error);
        } finally {
          setUploadQueue([]);
        }
      }

      // Handle PDF files (convert to Data URLs)
      if (pdfFiles.length > 0) {
        try {
          const dataUrlFileParts = await convertPdfsToDataURLs(pdfFiles);
          setDataUrlFiles((currentDataUrlFiles) => [
            ...currentDataUrlFiles,
            ...dataUrlFileParts,
          ]);
        } catch (error) {
          console.error('Error converting PDF files to Data URLs!', error);
          toast.error('Failed to process PDF files, please try again!');
        }
      }
    },
    [setAttachments, session?.accessToken],
  );

  const removeAttachment = useCallback(async (attachmentToRemove) => {
    // Check if it's a data URL file (non-image) or uploaded file (image)
    const isDataUrlFile = attachmentToRemove.url && attachmentToRemove.url.startsWith('data:');
    
    if (isDataUrlFile) {
      // Remove from dataUrlFiles state
      setDataUrlFiles((currentDataUrlFiles) => 
        currentDataUrlFiles.filter((file) => file.url !== attachmentToRemove.url)
      );
    } else {
      // Remove from attachments state (uploaded images)
      setAttachments((currentAttachments) => 
        currentAttachments.filter((attachment) => attachment.url !== attachmentToRemove.url)
      );

      // Delete file from storage if it has an _id (meaning it was uploaded successfully)
      if (attachmentToRemove._id && session?.accessToken) {
        try {
          await FilesApi.delete({
            token: session.accessToken,
            id: attachmentToRemove._id
          });
        } catch (error) {
          console.error('Failed to delete file from storage:', error);
          // Don't show error to user as the file is already removed from UI
          // and this is a cleanup operation
        }
      }
    }
  }, [setAttachments, setDataUrlFiles, session?.accessToken]);

  const { isAtBottom, scrollToBottom } = useScrollToBottom();

  // Drag and drop handlers
  const handleDragEnter = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current++;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current--;
    if (dragCounter.current === 0) {
      setIsDragging(false);
    }
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    dragCounter.current = 0;

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      // Process files the same way as file input
      const supportedFiles = files.filter(isSupportedFileType);
      const unsupportedFiles = files.filter(file => !isSupportedFileType(file));

      if (unsupportedFiles.length > 0) {
        const unsupportedFileNames = unsupportedFiles.map(file => file.name).join(', ');
        toast.error(`File type not supported yet: ${unsupportedFileNames}. Currently only images and PDF files are supported.`);
      }

      if (supportedFiles.length > 0) {
        // Use the existing file processing logic
        const event = { target: { files: supportedFiles } };
        handleFileChange(event);
      }
    }
  }, [handleFileChange]);

  // Handle paste events for images
  const handlePaste = useCallback((e) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile();
        if (file) {
          e.preventDefault();
          const event = { target: { files: [file] } };
          handleFileChange(event);
          break;
        }
      }
    }
  }, [handleFileChange]);

  useEffect(() => {
    if (status === 'submitted') {
      scrollToBottom();
    }
  }, [status, scrollToBottom]);

  return (
    <div 
      className="relative w-full flex flex-col gap-4"
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* MCP Tools popover will be rendered beside the attachments icon in the control row below */}
      <DragDropOverlay isDragging={isDragging} />
      <AnimatePresence>
        {!isAtBottom && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="absolute left-1/2 bottom-28 -translate-x-1/2 z-50"
          >
            <Button
              data-testid="scroll-to-bottom-button"
              className="rounded-full"
              size="icon"
              variant="outline"
              onClick={(event) => {
                event.preventDefault();
                scrollToBottom();
              }}
            >
              <ArrowDown />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {messages.length === 0 &&
        attachments.length === 0 &&
        dataUrlFiles.length === 0 &&
        uploadQueue.length === 0 && (
          <SuggestedActions
            sendMessage={sendMessage}
            chatId={chatId}
            selectedVisibilityType={selectedVisibilityType}
          />
        )}

      <input
        type="file"
        className="fixed -top-4 -left-4 size-0.5 opacity-0 pointer-events-none"
        ref={fileInputRef}
        multiple
        onChange={handleFileChange}
        tabIndex={-1}
      />

      {(attachments.length > 0 || dataUrlFiles.length > 0 || uploadQueue.length > 0) && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.2 }}
          data-testid="attachments-preview"
          className="flex flex-row gap-2 overflow-x-auto items-end scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 scrollbar-track-transparent pb-1 pt-2 pr-2"
        >
          {/* Show uploaded image attachments */}
          {attachments.map((attachment, index) => (
            <AnimatedPreviewAttachment 
              key={attachment.url} 
              attachment={attachment}
              onRemove={removeAttachment}
              index={index}
            />
          ))}

          {/* Show data URL files (non-images) */}
          {dataUrlFiles.map((file, index) => (
            <AnimatedPreviewAttachment 
              key={file.url} 
              attachment={{
                url: file.url,
                name: file.filename,
                contentType: file.mediaType,
              }}
              onRemove={removeAttachment}
              index={attachments.length + index}
            />
          ))}

          {/* Show uploading files */}
          {uploadQueue.map((filename, index) => (
            <AnimatedPreviewAttachment
              key={filename}
              attachment={{
                url: '',
                name: filename,
                contentType: '',
              }}
              isUploading={true}
              index={attachments.length + dataUrlFiles.length + index}
            />
          ))}
        </motion.div>
      )}

      <div className={cx(
        "relative rounded-2xl transition-all duration-200 overflow-hidden border border-input dark:border-zinc-700 bg-muted",
        isDragging && "ring-2 ring-primary ring-offset-2 ring-offset-background"
      )}>
        {/* Active MCP chips moved to the control row to avoid overlapping previews */}
        <Textarea
          data-testid="multimodal-input"
          ref={textareaRef}
          placeholder={isDragging ? "Drop files here..." : "Send a message..."}
          value={input}
          onChange={handleInput}
          className={cx(
            "min-h-[24px] max-h-[50dvh] overflow-y-auto resize-none !text-base bg-transparent !border-0 !shadow-none !outline-none focus-visible:ring-0 focus-visible:ring-offset-0 transition-opacity duration-200 pb-12",
            isDragging && "opacity-50",
            className
          )}
          rows={2}
          autoFocus
          disabled={isDragging}
          onKeyDown={(event) => {
          if (
            event.key === "Enter" && 
            !event.shiftKey &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault();

            if (status !== 'ready' && status !== 'error') {
              toast.error("Please wait for the model to finish its response!");
            } else {
              submitForm();
            }
          }
          }}
          onPaste={handlePaste}
        />
        
        {/* Control bar seamlessly integrated with input */}
        <div className="absolute bottom-0 left-0 right-0 bg-muted">
          <div className="flex justify-between p-1.5">
        <div className="flex items-center gap-1">
          <AttachmentsButton fileInputRef={fileInputRef} status={status} disabled={isDragging} />
          <OrchestrationPlannerSheet
            availableDataSources={availableDataSources}
            availableChannels={availableChannels}
            selectedDataSourceIds={selectedDataSourceIds}
            selectedChannelIds={selectedChannelIds}
            onToggleDataSource={onToggleDataSource}
            onToggleChannel={onToggleChannel}
            loading={dataSourcesLoading}
            error={dataSourcesError}
          />
          <McpToolsSelector
            mcpTools={enabledMcpTools}
            onChange={(next) => onMcpToolsChange?.(next)}
          />
        </div>
        
        <div className="flex items-center gap-1.5">
          {/* MCP chips: hidden on small screens, compact on md+ with overflow +N */}
          <McpToolsChips tools={enabledMcpTools} />
          {hasActivationPlan && (
            <Button
              type="button"
              size="sm"
              className="px-2 h-7 text-xs"
              disabled={status !== "ready" && status !== "error"}
              onClick={(event) => {
                event.preventDefault();
                handleGeneratePlan();
              }}
            >
              {status === "submitted" || status === "streaming" ? "Generating..." : "Generate Plan"}
            </Button>
          )}
          {(attachments.length > 0 || dataUrlFiles.length > 0) && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="text-xs text-muted-foreground px-2"
            >
              {attachments.length + dataUrlFiles.length} file{attachments.length + dataUrlFiles.length > 1 ? 's' : ''} attached
            </motion.div>
          )}
          
          {status === 'submitted' || status === 'streaming' ? (
            <StopButton stop={stop} setMessages={setMessages} />
          ) : (
            <SendButton
              input={input}
              submitForm={submitForm}
              uploadQueue={uploadQueue}
              hasAttachments={attachments.length > 0 || dataUrlFiles.length > 0}
            />
          )}
        </div>
      </div>
    </div>
    </div>
    </div>
  );
}


export const MultimodalInput = memo(
  PureMultimodalInput,
  (prevProps, nextProps) => {
    // Only rerender if these specific props change
    if (prevProps.input !== nextProps.input) return false;
    if (prevProps.status !== nextProps.status) return false;
    if (!equal(prevProps.attachments, nextProps.attachments)) return false;
    if (prevProps.selectedVisibilityType !== nextProps.selectedVisibilityType) return false;
    if (prevProps.chatId !== nextProps.chatId) return false;
    if (prevProps.session !== nextProps.session) return false;
    // Re-render when MCP tools change (from independent state)
    const prevMcp = prevProps.enabledMcpTools || [];
    const nextMcp = nextProps.enabledMcpTools || [];
    if (!equal(prevMcp, nextMcp)) return false;
    
    // For functions, we assume they're stable from useCallback or similar
    // These should not change on every render if properly memoized
    if (prevProps.setInput !== nextProps.setInput) return false;
    if (prevProps.stop !== nextProps.stop) return false;
    if (prevProps.setAttachments !== nextProps.setAttachments) return false;
    if (prevProps.setMessages !== nextProps.setMessages) return false;
    if (prevProps.sendMessage !== nextProps.sendMessage) return false;
    if (!equal(prevProps.availableDataSources, nextProps.availableDataSources)) return false;
    if (!equal(prevProps.availableChannels, nextProps.availableChannels)) return false;
    if (!equal(prevProps.selectedDataSourceIds, nextProps.selectedDataSourceIds)) return false;
    if (!equal(prevProps.selectedChannelIds, nextProps.selectedChannelIds)) return false;
    if (prevProps.dataSourcesLoading !== nextProps.dataSourcesLoading) return false;
    if (prevProps.dataSourcesError !== nextProps.dataSourcesError) return false;
    if (prevProps.onToggleDataSource !== nextProps.onToggleDataSource) return false;
    if (prevProps.onToggleChannel !== nextProps.onToggleChannel) return false;
    
    // Check messages length only (not deep equality since we only need length for SuggestedActions)
    if (prevProps.messages?.length !== nextProps.messages?.length) return false;

    return true;
  }
);

function PureAttachmentsButton({
  fileInputRef,
  status,
  disabled,
}) {
  return (
    <FileUploadTooltip>
      <Button
        data-testid="attachments-button"
        className="rounded-md rounded-bl-lg p-[7px] h-fit dark:border-zinc-700 hover:dark:bg-zinc-900 hover:bg-zinc-200 transition-colors"
        onClick={(event) => {
          event.preventDefault();
          fileInputRef.current?.click();
        }}
        disabled={(status !== 'ready' && status !== 'error') || disabled}
        variant="ghost"
      >
        <Paperclip size={14} />
      </Button>
    </FileUploadTooltip>
  );
}

const AttachmentsButton = memo(PureAttachmentsButton);

function PureStopButton({ stop, setMessages }) {
  return (
    <Button
      data-testid="stop-button"
      className="rounded-full p-1.5 h-fit border dark:border-zinc-600"
      onClick={(event) => {
        event.preventDefault();
        stop();
        setMessages((messages) => messages);
      }}
    >
      <StopIcon size={14} />
    </Button>
  );
}

const StopButton = memo(PureStopButton);

function PureSendButton({ submitForm, input, uploadQueue, hasAttachments }) {
  return (
    <Button
      data-testid="send-button"
      className="rounded-full p-1.5 h-fit border dark:border-zinc-600"
      onClick={(event) => {
        event.preventDefault();
        submitForm();
      }}
      disabled={(input.length === 0 && !hasAttachments) || uploadQueue.length > 0}
    >
      <ArrowUpIcon size={14} />
    </Button>
  );
}

const SendButton = memo(PureSendButton, (prevProps, nextProps) => {
  if (prevProps.uploadQueue.length !== nextProps.uploadQueue.length)
    return false;
  if (prevProps.input !== nextProps.input) return false;
  if (prevProps.hasAttachments !== nextProps.hasAttachments) return false;
  return true;
});



