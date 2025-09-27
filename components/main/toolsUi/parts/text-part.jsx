import { Button } from "@/components/ui/button";
import { CopyIcon, Pencil } from "lucide-react";
import { cn, sanitizeText } from "@/lib/utils";
import { Markdown } from "@/components/main/markdown";
import { StreamingIndicator } from "@/components/main/streaming-indicator";
import { TooltipWrapper } from "@/components/custom/ui/tooltip-wrapper";
import { useCopyToClipboard } from "usehooks-ts";
import { toast } from "sonner";


const userMessageActions = [
  {
    key: "edit",
    icon: Pencil,
    tooltip: "Edit message",
    testId: "message-edit-button",
    action: "edit",
  },
  {
    key: "copy",
    icon: CopyIcon,
    tooltip: "Copy",
    action: "copy",
  },
];

export const TextPart = ({ part, props }) => {
  const { message, isReadonly, setMode, isLoading } = props;
  // Check for streaming state OR if this is an assistant message that's loading
  const isStreaming =
    part.state === "streaming" || (message.role === "assistant" && isLoading);
  const textContent = part.text || "";
  const [_, copyToClipboard] = useCopyToClipboard();

  return (
    <div className="flex flex-row gap-2 items-start min-w-0 w-full">
      {message.role === "user" && !isReadonly && (
        <div>
          {userMessageActions.map(({ key, icon: Icon, tooltip, action, testId }) => {
            const onClick =
              action === "edit"
                ? () => setMode("edit")
                : async () => {
                    await copyToClipboard(textContent);
                    toast.success("Copied to clipboard!");
                  };
            return (
              <TooltipWrapper key={key} content={tooltip} delayDuration={0}>
                <Button
                  {...(testId ? { ["data-testid"]: testId } : {})}
                  className="px-2 h-fit rounded-full text-muted-foreground opacity-0 group-hover/message:opacity-100"
                  variant="ghost"
                  onClick={onClick}
                >
                  <Icon />
                </Button>
              </TooltipWrapper>
            );
          })}
        </div>
      )}

      <div
        data-testid="message-content"
        className={cn("flex flex-col gap-4 relative min-w-0 w-full", {
          "px-3 py-2 rounded-xl bg-muted/60 text-foreground backdrop-blur supports-[backdrop-filter]:bg-muted/60  shadow-sm":
            message.role === "user",
        })}
      >
        <Markdown isStreaming={isStreaming}>{sanitizeText(textContent)}</Markdown>
        {isStreaming && <StreamingIndicator />}
      </div>
    </div>
  );
};
