export const SourceUrlPart = ({ part }) => (
  <div className="p-2 border rounded bg-blue-50 dark:bg-blue-950/20">
    <div className="text-sm font-medium">Source</div>
    <a
      href={part.url}
      target="_blank"
      rel="noopener noreferrer"
      className="text-blue-600 hover:text-blue-800 text-sm underline"
    >
      {part.title || part.url}
    </a>
  </div>
);

export const SourceDocumentPart = ({ part }) => (
  <div className="p-2 border rounded bg-green-50 dark:bg-green-950/20">
    <div className="text-sm font-medium">Document Source</div>
    <div className="text-sm text-muted-foreground">
      {part.title} {part.filename && `(${part.filename})`}
    </div>
    <div className="text-xs text-muted-foreground">{part.mediaType}</div>
  </div>
);

export const ErrorPart = ({ part }) => (
  <div className="text-red-500 p-2 bg-red-50 dark:bg-red-950/20 rounded">
    <div className="font-medium">Tool Error</div>
    <div className="text-sm">{part.errorText}</div>
  </div>
); 