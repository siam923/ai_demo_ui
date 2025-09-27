'use client';

import { useMemo } from 'react';
import { models } from '@/lib/ai/models';
import { setCookie, cn } from '@/lib/utils';
import { DropdownWrapper } from '@/components/custom/ui/dropdown-wrapper';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ChevronDown, CheckCircle } from 'lucide-react';

export function ModelSelector({
  className,
  supportedModels, // Array of model IDs that the agent supports
  selectedModelId,
  onModelChange,
}) {
  // Filter models based on agent's supported models
  const availableModels = useMemo(() => {
    if (!supportedModels || supportedModels.length === 0) {
      return models; // Return all models if no restriction
    }
    return models.filter(model => supportedModels.includes(model.id));
  }, [supportedModels]);

  const selectedModel = useMemo(
    () => availableModels.find((model) => model.id === selectedModelId),
    [selectedModelId, availableModels],
  );

  const handleValueChange = (value) => {
    onModelChange?.(value);
    setCookie('chat-model', value);
  };

  const trigger = (
    <Button 
      variant="outline" 
      className={cn("md:px-2 md:h-[34px] justify-between", className)}
    >
      {selectedModel?.label || "Select model..."}
      <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
    </Button>
  );

  return (
    <DropdownWrapper
      trigger={trigger}
      align="start"
      contentClassName="min-w-[300px]"
    >
      {availableModels.map((model) => (
        <DropdownMenuItem
          key={model.id}
          onClick={() => handleValueChange(model.id)}
          className="gap-4 flex flex-row justify-between items-center cursor-pointer"
        >
          <div className="flex flex-col gap-1 items-start">
            <span>{model.label}</span>
            {model.description && (
              <span className="text-xs text-muted-foreground">
                {model.description}
              </span>
            )}
          </div>
          {model.id === selectedModelId && (
            <CheckCircle className="h-4 w-4 text-foreground" />
          )}
        </DropdownMenuItem>
      ))}
      {supportedModels && supportedModels.length > 0 && (
        <div className="px-2 py-1 text-xs text-muted-foreground border-t mt-1">
          Only models supported by this agent are shown
        </div>
      )}
    </DropdownWrapper>
  );
}
