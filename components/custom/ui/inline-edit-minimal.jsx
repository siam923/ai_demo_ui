'use client';

import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

export function InlineEditMinimal({
  value,
  onSave,
  isEditing,
  onEditStart,
  onEditEnd,
  className,
  inputClassName,
  placeholder = "Enter text...",
  maxLength = 100,
  disabled = false,
}) {
  const [editValue, setEditValue] = useState(value);
  const inputRef = useRef(null);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (isEditing) {
      setEditValue(value);
      // Focus and select all text when editing starts
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
          inputRef.current.select();
        }
      }, 0);
    }
  }, [isEditing, value]);

  const handleSave = () => {
    const trimmedValue = editValue.trim();
    if (trimmedValue && trimmedValue !== value) {
      onSave(trimmedValue);
    }
    onEditEnd?.();
  };

  const handleCancel = () => {
    setEditValue(value);
    onEditEnd?.();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel();
    }
  };

  const handleInputChange = (e) => {
    setEditValue(e.target.value);
  };

  const handleBlur = () => {
    // Small delay to check if we're still focused (clicking inside the component)
    setTimeout(() => {
      if (!isFocused) {
        handleSave();
      }
    }, 100);
  };

  if (isEditing) {
    return (
      <div 
        className={cn("relative w-full", className)}
        onMouseDown={() => setIsFocused(true)}
        onMouseUp={() => setIsFocused(false)}
      >
        <input
          ref={inputRef}
          type="text"
          value={editValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          placeholder={placeholder}
          maxLength={maxLength}
          disabled={disabled}
          className={cn(
            "w-full bg-transparent outline-none text-sm",
            "border-b border-sidebar-accent-foreground/20",
            "focus:border-sidebar-accent-foreground/50",
            "transition-colors duration-200",
            "py-0.5",
            inputClassName
          )}
        />
        <div className="absolute -bottom-5 left-0 text-xs text-muted-foreground">
          Press Enter to save, Esc to cancel
        </div>
      </div>
    );
  }

  return (
    <div 
      className={cn(
        "cursor-pointer truncate hover:opacity-80 transition-opacity",
        className
      )}
      onClick={onEditStart}
      title={value}
    >
      {value}
    </div>
  );
} 