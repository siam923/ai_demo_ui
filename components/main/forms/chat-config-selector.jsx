"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Settings2, Lock } from "lucide-react";
import { TooltipWrapper } from "@/components/custom/ui/tooltip-wrapper";

export function ChatConfigSelector({
  config,
  onConfigChange,
  isLocked = false,
}) {
  const handleChange = (key, value) => {
    if (!isLocked) {
      onConfigChange({ [key]: value });
    }
  };

  return (
    <TooltipWrapper
      content={
        isLocked ? "View current settings (locked)" : "Chat Settings"
      }
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className={`h-[34px] w-[34px] relative ${
              isLocked ? "opacity-75" : ""
            }`}
            // Remove disabled so users can still view the dropdown when locked
          >
            {isLocked ? <Lock /> : <Settings2 />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>
            Chat Settings
            {isLocked && (
              <span className="block text-xs font-normal text-muted-foreground mt-1">
                <Lock className="h-3 w-3 inline mr-1" />
                Locked after first message
              </span>
            )}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />

          {isLocked ? (
            // Show current configuration in read-only mode when locked
            <>
              <div className="px-2 py-1.5">
                <div className="text-sm font-medium mb-2">Current Settings:</div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center">
                    <span>Save to Database:</span>
                    <span className={`font-medium ${config.memory ? 'text-green-600' : 'text-gray-500'}`}>
                      {config.memory ? "Enabled" : "Disabled"}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span>OpenAI Storage:</span>
                    <span className={`font-medium ${config.store ? 'text-green-600' : 'text-gray-500'}`}>
                      {config.store ? "Enabled" : "Disabled"}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span>Visibility:</span>
                    <span className="font-medium text-blue-600">
                      {config.visibilityType === "PUBLIC" ? "Public" : "Private"}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span>Read Only:</span>
                    <span className={`font-medium ${config.isReadOnly ? 'text-orange-600' : 'text-gray-500'}`}>
                      {config.isReadOnly ? "Enabled" : "Disabled"}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="px-2 py-1.5 text-xs text-muted-foreground border-t">
                Settings are locked after the first message is sent
              </div>
            </>
          ) : (
            // Show interactive controls when not locked
            <>
              <DropdownMenuCheckboxItem
                checked={config.memory}
                onCheckedChange={(checked) => handleChange("memory", checked)}
              >
                Save to Database
                <span className="ml-auto text-xs text-muted-foreground">
                  {config.memory ? "On" : "Off"}
                </span>
              </DropdownMenuCheckboxItem>

              <DropdownMenuCheckboxItem
                checked={config.store}
                onCheckedChange={(checked) => handleChange("store", checked)}
              >
                OpenAI Storage
                <span className="ml-auto text-xs text-muted-foreground">
                  {config.store ? "On" : "Off"}
                </span>
              </DropdownMenuCheckboxItem>

              <div className="px-2 py-1.5 text-xs text-muted-foreground">
                Note: Database and OpenAI storage are mutually exclusive
              </div>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onClick={() => handleChange("visibilityType", "PUBLIC")}
                className={config.visibilityType === "PUBLIC" ? "bg-accent" : ""}
              >
                Public Chat
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => handleChange("visibilityType", "PRIVATE")}
                className={config.visibilityType === "PRIVATE" ? "bg-accent" : ""}
              >
                Private Chat
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuCheckboxItem
                checked={config.isReadOnly}
                onCheckedChange={(checked) => handleChange("isReadOnly", checked)}
              >
                Read Only Mode
              </DropdownMenuCheckboxItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </TooltipWrapper>
  );
}
