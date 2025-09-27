export const UnknownPart = ({ part, type }) => (
  <div className="p-2 border border-dashed border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20 rounded">
    <div className="text-sm font-medium text-yellow-700 dark:text-yellow-300">
      Unknown Message Part: {type}
    </div>
    <pre className="text-xs text-muted-foreground mt-1 whitespace-pre-wrap">
      {JSON.stringify(part, null, 2)}
    </pre>
  </div>
); 