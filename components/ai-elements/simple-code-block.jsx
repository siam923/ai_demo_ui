'use client';
import { CheckIcon, CopyIcon } from 'lucide-react';
import { useState, memo, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// Simple syntax highlighting that works well during streaming
const highlightCode = (code, language) => {
  // Split by lines to preserve structure
  const lines = code.split('\n');
  
  return lines.map((line, lineIndex) => {
    // Skip empty lines
    if (!line.trim()) {
      return <div key={lineIndex}>{'\n'}</div>;
    }

    // Process each line for basic patterns
    let keyCounter = 0;

    // Simple patterns - order matters!
    const patterns = [
      // Comments (must come first to avoid conflicts)
      { regex: /^(\s*)(\/\/.*|#.*|--.*)/gm, className: 'text-gray-500 dark:text-gray-400 italic' },
      // Strings with quotes
      { regex: /(['"`])([^'"`]*)\1/g, className: 'text-green-600 dark:text-green-400' },
      // Numbers
      { regex: /\b(\d+\.?\d*)\b/g, className: 'text-blue-600 dark:text-blue-400' },
      // Common keywords
      { regex: /\b(function|const|let|var|if|else|for|while|return|class|import|export|from|async|await|def|elif|except|try|catch|finally|throw|new|this|self|true|false|null|undefined|None|True|False)\b/g, className: 'text-purple-600 dark:text-purple-400 font-medium' },
      // Function calls (word followed by parenthesis)
      { regex: /\b([a-zA-Z_]\w*)\s*(?=\()/g, className: 'text-blue-600 dark:text-blue-400' },
    ];

    // TypeScript/TSX specific light highlighting
    const isTS = typeof language === 'string' && /(ts|tsx|typescript)/i.test(language || '');
    if (isTS) {
      patterns.push(
        // TS keywords
        { regex: /\b(interface|type|extends|implements|readonly|public|private|protected|enum|keyof|typeof|infer|satisfies|as|declare|namespace|module|abstract|override)\b/g, className: 'text-purple-600 dark:text-purple-400 font-medium' },
        // Interface or type name right after the keyword
        { regex: /(?<=\binterface\s+)[A-Za-z_][A-Za-z0-9_]*/g, className: 'text-sky-700 dark:text-sky-400' },
        { regex: /(?<=\btype\s+)[A-Za-z_][A-Za-z0-9_]*/g, className: 'text-sky-700 dark:text-sky-400' },
        // Generics e.g., Foo<Bar, Baz>
        { regex: /\b[A-Za-z_][A-Za-z0-9_]*\s*<[^>\n]+>/g, className: 'text-teal-600 dark:text-teal-400' },
        // Type annotations e.g., : string | number[]
        { regex: /:\s*[A-Za-z_][A-Za-z0-9_\[\]\<\>\|&\s\.,?]+/g, className: 'text-sky-600 dark:text-sky-400' },
        // "as" casts e.g., as string
        { regex: /\bas\s+[A-Za-z_][A-Za-z0-9_\[\]\<\>\|&\s\.,?]+/g, className: 'text-sky-600 dark:text-sky-400' },
      );
    }

    // Apply each pattern
    let result = line;
    let elements = [];
    let lastIndex = 0;

    // First pass: identify all matches and their positions
    let matches = [];
    
    patterns.forEach(({ regex, className }) => {
      let match;
      regex.lastIndex = 0; // Reset regex
      while ((match = regex.exec(line)) !== null) {
        matches.push({
          start: match.index,
          end: match.index + match[0].length,
          text: match[0],
          className
        });
      }
    });

    // Sort matches by position
    matches.sort((a, b) => a.start - b.start);

    // Remove overlapping matches (keep first)
    let filteredMatches = [];
    let lastEnd = -1;
    
    matches.forEach(match => {
      if (match.start >= lastEnd) {
        filteredMatches.push(match);
        lastEnd = match.end;
      }
    });

    // Build the result
    filteredMatches.forEach((match, i) => {
      // Add text before match
      if (match.start > lastIndex) {
        elements.push(
          <span key={`text-${lineIndex}-${keyCounter++}`}>
            {line.substring(lastIndex, match.start)}
          </span>
        );
      }
      
      // Add matched text with highlighting
      elements.push(
        <span key={`match-${lineIndex}-${keyCounter++}`} className={match.className}>
          {match.text}
        </span>
      );
      
      lastIndex = match.end;
    });

    // Add remaining text
    if (lastIndex < line.length) {
      elements.push(
        <span key={`end-${lineIndex}-${keyCounter++}`}>
          {line.substring(lastIndex)}
        </span>
      );
    }

    return <div key={lineIndex}>{elements}</div>;
  });
};

export const SimpleCodeBlock = ({
  code,
  language,
  showLineNumbers = false,
  className,
  isStreaming = false,
  ...props
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (typeof window === 'undefined' || !navigator.clipboard?.writeText) {
      return;
    }
    
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  // Memoize the highlighted code to prevent re-processing
  const highlightedCode = useMemo(() => {
    // During streaming, for performance, only highlight if code is small
    if (isStreaming && code.length > 5000) {
      return <span className="whitespace-pre">{code}</span>;
    }
    return highlightCode(code, language);
  }, [code, isStreaming, language]);
  
  return (
    <div
      className={cn(
        'relative w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950',
        className
      )}
      {...props}
    >
      {/* Header with language label and copy button */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
          {language || 'plaintext'}
        </span>
        <Button
          onClick={handleCopy}
          size="icon"
          variant="ghost"
          className="h-7 w-7 text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          {copied ? <CheckIcon className="h-3.5 w-3.5" /> : <CopyIcon className="h-3.5 w-3.5" />}
        </Button>
      </div>
      
      {/* Code content with basic highlighting */}
      <div className="overflow-x-auto">
        <pre className="p-4 text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
          <code className="font-mono whitespace-pre-wrap">
            {highlightedCode}
          </code>
        </pre>
      </div>
    </div>
  );
};

// Export a memoized version to prevent unnecessary re-renders
export default memo(SimpleCodeBlock, (prevProps, nextProps) => {
  return (
    prevProps.code === nextProps.code &&
    prevProps.language === nextProps.language &&
    prevProps.showLineNumbers === nextProps.showLineNumbers &&
    prevProps.isStreaming === nextProps.isStreaming &&
    prevProps.className === nextProps.className
  );
});
