"use client";
import React, { memo } from "react";
import { toast } from "sonner";
import { Copy, Check } from "lucide-react";

export const CodeBlock = memo(({ inline, className, children, ...props }) => {
  const [copied, setCopied] = React.useState(false);
  const code = String(children).replace(/\n$/, "");

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    toast.success("Code copied to clipboard!", {
      duration: 2000,
    });
    setTimeout(() => setCopied(false), 2000);
  };

  if (!inline) {
    return (
      <div className="not-prose flex flex-col relative group">
        <button
          onClick={copyToClipboard}
          className={`
            absolute top-2 right-2 flex items-center gap-1.5 px-2 py-1 rounded-md
            transition-all duration-200 opacity-0 group-hover:opacity-100
            ${
              copied
                ? "bg-green-500/10 text-green-400"
                : "bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
            }
          `}
          aria-label="Copy code to clipboard"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
        </button>
        <pre
          {...props}
          className={`text-sm w-full overflow-x-auto dark:bg-zinc-900 bg-zinc-100 p-4 border border-zinc-200 dark:border-zinc-700 rounded-xl dark:text-zinc-50 text-zinc-900`}
        >
          <code className="whitespace-pre-wrap break-words">{children}</code>
        </pre>
      </div>
    );
  } else {
    return (
      <code
        className={`${className} text-sm bg-zinc-300 dark:bg-zinc-600 py-0.5 px-1 rounded-md`}
        {...props}
      >
        {children}
      </code>
    );
  }
});

CodeBlock.displayName = "CodeBlock";


// 
// 'use client';

// export function CodeBlock({
//   node,
//   inline,
//   className,
//   children,
//   ...props
// }) {
//   if (!inline) {
//     return (
//       <div className="not-prose flex flex-col">
//         <pre
//           {...props}
//           className={`text-sm w-full overflow-x-auto dark:bg-zinc-900 p-4 border border-zinc-200 dark:border-zinc-700 rounded-xl dark:text-zinc-50 text-zinc-900`}
//         >
//           <code className="whitespace-pre-wrap break-words">{children}</code>
//         </pre>
//       </div>
//     );
//   } else {
//     return (
//       <code
//         className={`${className} text-sm bg-zinc-100 dark:bg-zinc-800 py-0.5 px-1 rounded-md`}
//         {...props}
//       >
//         {children}
//       </code>
//     );
//   }
// }
