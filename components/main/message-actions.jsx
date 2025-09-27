import { toast } from 'sonner';
import { useCopyToClipboard } from 'usehooks-ts';
import { CopyIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TooltipProvider } from '@/components/ui/tooltip';
import { TooltipWrapper } from '@/components/custom/ui/tooltip-wrapper';
import { memo } from 'react';

export function PureMessageActions({
  message,
  isLoading,
}) {
  const [_, copyToClipboard] = useCopyToClipboard();

  // Extract text content from message parts
  const getMessageText = (message) => {
    // Handle legacy content format
    if (message.content && typeof message.content === 'string') {
      return message.content;
    }
    
    // Handle new parts format
    if (message.parts && Array.isArray(message.parts)) {
      const textParts = message.parts
        .filter(part => part.type === 'text')
        .map(part => part.text)
        .filter(Boolean);
      return textParts.join('\n');
    }
    
    return '';
  };

  if (isLoading) return null;
  if (message.role === 'user') return null;
  if (message.toolInvocations && message.toolInvocations.length > 0)
    return null;

  const textContent = getMessageText(message);
  
  // Don't show copy button if there's no text content to copy
  if (!textContent.trim()) return null;

  return (

      <div className="flex flex-row gap-2">
        <TooltipWrapper content="Copy" delayDuration={0}>
          <Button
            className="px-2 h-fit rounded-full text-muted-foreground"
            variant="ghost"
            onClick={async () => {
              await copyToClipboard(textContent);
              toast.success('Copied to clipboard!');
            }}
          >
            <CopyIcon />
          </Button>
        </TooltipWrapper>
      </div>
  
  );
}

export const MessageActions = memo(
  PureMessageActions,
  (prevProps, nextProps) => {
    if (prevProps.isLoading !== nextProps.isLoading) return false;
    if (prevProps.message !== nextProps.message) return false;
    if (prevProps.chatId !== nextProps.chatId) return false;

    return true;
  },
);
