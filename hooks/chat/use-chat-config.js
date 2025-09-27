"use client";

import { useState, useCallback, useEffect } from 'react';
import { getStorageItem, setStorageItem, removeStorageItem } from '@/lib/storage-utils';

export function useChatConfig(initialConfig = {}) {
  // Get chat ID for localStorage key
  const chatId = initialConfig.chatId || 'default';
  const storageKey = `chat-config-${chatId}`;

  // Initialize config with localStorage or defaults
  const [config, setConfig] = useState(() => {
    // Try to load from localStorage first using storage utils
    const savedConfig = getStorageItem(storageKey);
    
    if (savedConfig) {
      console.log('=== CONFIG INITIALIZATION ===');
      console.log('Loaded config from localStorage:', savedConfig);
      console.log('Initial config passed:', initialConfig);
      
      const finalConfig = {
        visibilityType: savedConfig.visibilityType || initialConfig.visibilityType || 'PUBLIC',
        isReadOnly: savedConfig.isReadOnly ?? initialConfig.isReadOnly ?? false,
        memory: savedConfig.memory ?? true,  // Use saved value or default
        store: savedConfig.store ?? false,   // Use saved value or default
        ...savedConfig, // Apply all saved config
      };
      
      console.log('Final initialized config:', finalConfig);
      console.log('=============================');
      return finalConfig;
    }

    // Fallback to default config when no localStorage data
    return {
      visibilityType: initialConfig.visibilityType || 'PUBLIC',
      isReadOnly: initialConfig.isReadOnly || false,
      memory: initialConfig.memory ?? true,  // Default: use database storage
      store: initialConfig.store ?? false,   // Default: don't use OpenAI persistence
      ...initialConfig
    };
  });

  // Save to localStorage whenever config changes
  useEffect(() => {
    console.log('=== CONFIG STATE CHANGED ===');
    console.log('New config state:', config);
    
    const success = setStorageItem(storageKey, config);
    if (success) {
      // console.log('Saved config to localStorage:', config);
    } else {
      console.warn('Failed to save chat config to localStorage');
    }
    // console.log('============================');
  }, [config, storageKey]);

  const updateConfig = useCallback((updates) => {
    console.log('=== UPDATE CONFIG CALLED ===');
    console.log('Updates received:', updates);
    
    setConfig(prev => {
      console.log('Previous config:', prev);
      const newConfig = { ...prev, ...updates };
      
      // Handle mutual exclusivity between memory and store
      // Only enforce this if the user is explicitly changing one of these values
      if ('memory' in updates && updates.memory === true) {
        // If enabling memory, disable store
        newConfig.store = false;
        console.log('Enabled memory, disabled store');
      } else if ('store' in updates && updates.store === true) {
        // If enabling store, disable memory
        newConfig.memory = false;
        console.log('Enabled store, disabled memory');
      }
      
      // console.log('Final new config:', newConfig);
      // console.log('Config state will update to:', newConfig);
      // console.log('===============================');
      return newConfig;
    });
  }, []);

  // Method to clear persisted config (useful for testing)
  const clearPersistedConfig = useCallback(() => {
    const success = removeStorageItem(storageKey);
    if (success) {
      console.log('Cleared persisted config');
    } else {
      console.warn('Failed to clear persisted config');
    }
  }, [storageKey]);

  return [config, updateConfig, clearPersistedConfig];
} 