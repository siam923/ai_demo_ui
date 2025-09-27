import { Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const PreviewAttachment = ({
  attachment,
  isUploading = false,
  onRemove,
}) => {
  const { name, url, contentType } = attachment;

  return (
    <div data-testid="input-attachment-preview" className="flex flex-col gap-2 relative pt-2 pr-2">
      {!isUploading && onRemove && (
        <Button
          variant="ghost"
          size="sm"
          className="absolute top-0 right-0 h-6 w-6 p-0 rounded-full bg-background border border-border hover:bg-destructive hover:text-destructive-foreground z-10"
          onClick={() => onRemove(attachment)}
        >
          <X size={12} />
        </Button>
      )}
      
      <div className="w-20 h-16 aspect-video bg-muted rounded-md relative flex flex-col items-center justify-center">
        {contentType ? (
          // console.log("contentType X", contentType),
          contentType.startsWith('image') ? (
            // NOTE: it is recommended to use next/image for images
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={url}
              src={url}
              alt={name ?? 'An image attachment'}
              className="rounded-md size-full object-cover"
            />
          ) : (
            <div className="text-xs text-muted-foreground p-2 text-center">
              {name?.split('.').pop()?.toUpperCase() || 'FILE'}
            </div>
          )
        ) : (
          <div className="text-xs text-muted-foreground">FILE</div>
        )}

        {isUploading && (
          <div
            data-testid="input-attachment-loader"
            className="animate-spin absolute text-zinc-500"
          >
            <Loader2 size={16} />
          </div>
        )}
      </div>
      <div className="text-xs text-zinc-500 max-w-16 truncate">{name}</div>
    </div>
  );
};
