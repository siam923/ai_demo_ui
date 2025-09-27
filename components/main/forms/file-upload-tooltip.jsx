"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const FileUploadTooltip = ({ children }) => {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          {children}
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-xs">
          <div className="text-sm">
            <p className="font-medium mb-1">Supported file types:</p>
            <ul className="text-xs  space-y-0.5">
              <li>• Images (JPG, PNG, GIF, WebP)</li>
              <li>• PDF documents</li>
            </ul>
            <p className="text-xs text-foreground mt-2">
              You can also drag & drop or paste images directly
            </p>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};