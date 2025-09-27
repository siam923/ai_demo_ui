// Enhanced SearchingIndicator.jsx
'use client';

import { motion } from 'framer-motion';
import { Loader2, CheckCircle, Search, Database, FileText } from 'lucide-react';
import { useEffect, useState } from 'react';
import { TextShimmer } from '@/components/custom/ui/TextShimmer';
import { cn } from '@/lib/utils';

const searchMessages = {
  default: [
    "Generating context...",
    "Analyzing codebase...",
    "Indexing APIs..."
  ],
  database: [
    "Executing query...",
    "Processing data...",
    "Retrieving results..."
  ],
  fileSearch: [
    "Searching files...",
    "Finding context...",
    "Scanning documents..."
  ]
};

const completedMessages = {
  default: "Analysis completed",
  database: "Query executed",
  fileSearch: "Search completed"
};

const typeIcons = {
  default: Search,
  database: Database,
  fileSearch: FileText
};

const SearchingIndicator = ({ state = 'searching', type = 'default' }) => {
  const [message, setMessage] = useState("");
  const IconComponent = typeIcons[type] || Search;

  useEffect(() => {
    const getRandomMessage = () => {
      const messages = searchMessages[type] || searchMessages.default;
      const randomIndex = Math.floor(Math.random() * messages.length);
      return messages[randomIndex];
    };
    
    if (state === 'searching') {
      setMessage(getRandomMessage());
      
      // Change messages periodically for dynamic experience
      const interval = setInterval(() => {
        setMessage(getRandomMessage());
      }, 2500);
      
      return () => clearInterval(interval);
    } else if (state === 'complete') {
      setMessage(completedMessages[type] || completedMessages.default);
    }
  }, [state, type]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "flex items-center gap-2 p-2 rounded-md border transition-all duration-300 max-w-sm",
        state === 'searching' 
          ? "bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800" 
          : "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800"
      )}
    >
      {/* Icon with background */}
      <div className={cn(
        "flex items-center justify-center w-6 h-6 rounded-full flex-shrink-0",
        state === 'searching'
          ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
          : "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
      )}>
        {state === 'searching' ? (
          <Loader2 className="w-3 h-3 animate-spin" />
        ) : (
          <CheckCircle className="w-3 h-3" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1">
          {state === 'searching' ? (
            <TextShimmer 
              className="text-xs font-medium"
              duration={1.8}
              spread={1.5}
            >
              {message}
            </TextShimmer>
          ) : (
            <span className="text-xs font-medium text-foreground">
              {message}
            </span>
          )}
        </div>
        
        {/* Progress dots - more subtle */}
        {state === 'searching' && (
          <div className="mt-1 flex items-center gap-0.5">
            <div className="w-1 h-1 rounded-full bg-blue-400 animate-pulse" />
            <div className="w-1 h-1 rounded-full bg-blue-400 animate-pulse delay-75" />
            <div className="w-1 h-1 rounded-full bg-blue-400 animate-pulse delay-150" />
            <div className="w-1 h-1 rounded-full bg-blue-400 animate-pulse delay-300" />
          </div>
        )}
      </div>

      {/* Type indicator icon */}
      <div className={cn(
        "flex items-center justify-center w-4 h-4 flex-shrink-0 opacity-60",
        state === 'searching'
          ? "text-blue-500 dark:text-blue-400"
          : "text-green-500 dark:text-green-400"
      )}>
        <IconComponent className="w-3 h-3" />
      </div>
    </motion.div>
  );
};

export default SearchingIndicator;