"use client";

import { useRef, useEffect, useCallback, useState } from 'react';

export function useScrollToBottom() {
  const containerRef = useRef(null);
  const endRef = useRef(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [isUserScrolling, setIsUserScrolling] = useState(false);
  const scrollTimeoutRef = useRef(null);

  // Check if user is at bottom of scroll
  const checkIfAtBottom = useCallback(() => {
    if (!containerRef.current) return false;
    
    const container = containerRef.current;
    const threshold = 100; // pixels from bottom
    const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < threshold;
    
    setIsAtBottom(isNearBottom);
    return isNearBottom;
  }, []);

  // Smooth scroll to bottom
  const scrollToBottom = useCallback((behavior = 'smooth') => {
    if (!endRef.current) return;
    
    endRef.current.scrollIntoView({ 
      behavior,
      block: 'end',
      inline: 'nearest'
    });
  }, []);

  // Handle scroll events
  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;
    
    // Clear existing timeout
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    
    // Mark as user scrolling
    setIsUserScrolling(true);
    
    // Check if at bottom
    checkIfAtBottom();
    
    // Reset user scrolling flag after scroll ends
    scrollTimeoutRef.current = setTimeout(() => {
      setIsUserScrolling(false);
    }, 150);
  }, [checkIfAtBottom]);

  // Attach scroll listener
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      container.removeEventListener('scroll', handleScroll);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [handleScroll]);

  // Auto-scroll when new content appears (like ChatGPT)
  const autoScrollToBottom = useCallback((force = false) => {
    // Only auto-scroll if user is at bottom or force is true
    if (force || (isAtBottom && !isUserScrolling)) {
      scrollToBottom('smooth');
    }
  }, [isAtBottom, isUserScrolling, scrollToBottom]);

  // Viewport intersection handlers
  const onViewportEnter = useCallback(() => {
    setIsAtBottom(true);
  }, []);

  const onViewportLeave = useCallback(() => {
    setIsAtBottom(false);
  }, []);

  // Initial scroll to bottom on mount
  useEffect(() => {
    scrollToBottom('instant');
  }, []);

  return {
    containerRef,
    endRef,
    isAtBottom,
    isUserScrolling,
    scrollToBottom,
    autoScrollToBottom,
    onViewportEnter,
    onViewportLeave,
    checkIfAtBottom,
  };
}
