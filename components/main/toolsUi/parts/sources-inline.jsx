export const SourcesInline = ({ sources }) => {
  if (!Array.isArray(sources) || sources.length === 0) return null;
  return (
    <div className="mt-2">
      <div className="text-xs text-muted-foreground">
        <span className="mr-1">Sources:</span>
        {sources.map((s, i) => (
          <a
            key={(s.url || s.title || "source") + String(i)}
            href={s.url || undefined}
            target={s.url ? "_blank" : undefined}
            rel={s.url ? "noopener noreferrer" : undefined}
            title={s.title || s.url}
            className="mx-0.5 underline text-blue-600 hover:text-blue-800"
          >
            [{i + 1}]
          </a>
        ))}
      </div>
    </div>
  );
};


