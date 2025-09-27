export const GenericDataPart = ({ part, type }) => (
  <div className="text-xs text-muted-foreground p-2 bg-muted/30 rounded">
    <strong>{type}:</strong>
    <pre className="mt-1 whitespace-pre-wrap">
      {JSON.stringify(part.data, null, 2)}
    </pre>
  </div>
); 