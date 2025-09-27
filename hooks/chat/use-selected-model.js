"use client";

import { useState, useEffect } from 'react';
import { getCookie } from '@/lib/utils';

export function useSelectedModel(initialModel, agent) {
  const [selectedModelId, setSelectedModelId] = useState(() => {
    // Initialize with the initial model or agent's default
    return initialModel || agent?.default_model || 'gpt-4o-mini';
  });

  useEffect(() => {
    // Function to read model from cookie
    const readModelFromCookie = () => {
      if (typeof document !== 'undefined') {
        const cookieValue = getCookie('chat-model');
        if (cookieValue && agent?.supported_models?.includes(cookieValue)) {
          setSelectedModelId(cookieValue);
        } else {
          setSelectedModelId(agent?.default_model || 'gpt-4o-mini');
        }
      }
    };

    // Read initial value
    readModelFromCookie();

    // Listen for custom model change events
    const handleModelChange = () => readModelFromCookie();
    window.addEventListener('modelChanged', handleModelChange);

    // Also set up a less frequent polling as fallback
    const interval = setInterval(readModelFromCookie, 1000);

    return () => {
      window.removeEventListener('modelChanged', handleModelChange);
      clearInterval(interval);
    };
  }, [agent?.supported_models, agent?.default_model]);

  return selectedModelId;
} 