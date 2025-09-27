import Link from 'next/link';
import React, { memo, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import SimpleCodeBlock from '@/components/ai-elements/simple-code-block';

const createComponents = (isStreaming = false) => ({
  code: ({ node, className, children, ...props }) => {
    // Determine inline vs block by presence of newlines
    const text = Array.isArray(children) ? children.join('') : String(children ?? '');
    const isInline = !text.includes('\n');

    if (isInline) {
      return (
        <code className={`${className ?? ''} text-sm bg-zinc-300 dark:bg-zinc-600 py-0.5 px-1 rounded-md`} {...props}>
          {children}
        </code>
      );
    }

    const languageMatch = /language-(\w+)/.exec(className || '');
    const language = languageMatch?.[1];

    return (
      <SimpleCodeBlock 
        code={text.replace(/\n$/, '')} 
        language={language} 
        isStreaming={isStreaming}
        {...props}
      />
    );
  },
  pre: ({ children }) => <>{children}</>,
  ol: ({ node, children, ...props }) => {
    return (
      <ol className="list-decimal list-outside ml-4" {...props}>
        {children}
      </ol>
    );
  },
  li: ({ node, children, ...props }) => {
    return (
      <li className="py-1" {...props}>
        {children}
      </li>
    );
  },
  ul: ({ node, children, ...props }) => {
    return (
      <ul className="list-disc list-outside ml-4" {...props}>
        {children}
      </ul>
    );
  },
  table: ({ node, children, ...props }) => {
    return (
      <div className="not-prose my-4 max-w-2xs sm:max-w-xl md:max-w-2xl min-w-0">
        <div className="w-full min-w-0 overflow-x-auto overflow-y-hidden rounded-lg">
          <table
            className="caption-bottom text-sm border-collapse w-full"
            {...props}
          >
            {children}
          </table>
        </div>
      </div>
    );
  },
  thead: ({ node, children, ...props }) => {
    return (
      <thead className="[&_tr]:border-b" {...props}>
        {children}
      </thead>
    );
  },
  tbody: ({ node, children, ...props }) => {
    return (
      <tbody className="[&_tr:last-child]:border-0" {...props}>
        {children}
      </tbody>
    );
  },
  tr: ({ node, children, ...props }) => {
    return (
      <tr
        className="transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
        {...props}
      >
        {children}
      </tr>
    );
  },
  th: ({ node, children, ...props }) => {
    return (
      <th
        className="markdown-table-cell h-10 px-2 text-left align-top font-medium border border-border bg-muted/40"
        style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}
        {...props}
      >
        {children}
      </th>
    );
  },
  td: ({ node, children, ...props }) => {
    return (
      <td
        className="markdown-table-cell p-2 align-top border border-border"
        style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}
        {...props}
      >
        {children}
      </td>
    );
  },
  caption: ({ node, children, ...props }) => {
    return (
      <caption className="mt-4 text-sm text-muted-foreground" {...props}>
        {children}
      </caption>
    );
  },
  strong: ({ node, children, ...props }) => {
    return (
      <span className="font-semibold" {...props}>
        {children}
      </span>
    );
  },
  a: ({ node, children, ...props }) => {
    return (
      // @ts-expect-error
      <Link
        className="text-blue-500 hover:underline"
        target="_blank"
        rel="noreferrer"
        {...props}
      >
        {children}
      </Link>
    );
  },
  h1: ({ node, children, ...props }) => {
    return (
      <h1 className="text-3xl font-semibold mt-6 mb-2" {...props}>
        {children}
      </h1>
    );
  },
  h2: ({ node, children, ...props }) => {
    return (
      <h2 className="text-2xl font-semibold mt-6 mb-2" {...props}>
        {children}
      </h2>
    );
  },
  h3: ({ node, children, ...props }) => {
    return (
      <h3 className="text-xl font-semibold mt-6 mb-2" {...props}>
        {children}
      </h3>
    );
  },
  h4: ({ node, children, ...props }) => {
    return (
      <h4 className="text-lg font-semibold mt-6 mb-2" {...props}>
        {children}
      </h4>
    );
  },
  h5: ({ node, children, ...props }) => {
    return (
      <h5 className="text-base font-semibold mt-6 mb-2" {...props}>
        {children}
      </h5>
    );
  },
  h6: ({ node, children, ...props }) => {
    return (
      <h6 className="text-sm font-semibold mt-6 mb-2" {...props}>
        {children}
      </h6>
    );
  },
});

const remarkPlugins = [remarkGfm];
const rehypePlugins = [];

const NonMemoizedMarkdown = ({ children, isStreaming = false }) => {
  const components = useMemo(() => createComponents(isStreaming), [isStreaming]);
  
  return (
    <ReactMarkdown remarkPlugins={remarkPlugins} rehypePlugins={rehypePlugins} components={components}>
      {children}
    </ReactMarkdown>
  );
};

export const Markdown = memo(
  NonMemoizedMarkdown,
  (prevProps, nextProps) => prevProps.children === nextProps.children && prevProps.isStreaming === nextProps.isStreaming,
);
