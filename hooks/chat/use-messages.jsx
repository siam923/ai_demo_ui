"use client";

import { useState, useEffect } from 'react';
import { useScrollToBottom } from './use-scroll-to-bottom';

export function useMessages({
  chatId,
  status,
  // messages = [],
}) {
  const {
    containerRef,
    endRef,
    isAtBottom,
    isUserScrolling,
    scrollToBottom,
    autoScrollToBottom,
    onViewportEnter,
    onViewportLeave,
  } = useScrollToBottom();

  const [hasSentMessage, setHasSentMessage] = useState(false);

  // Reset state when chat changes
  useEffect(() => {
    if (chatId) {
      scrollToBottom('instant');
      setHasSentMessage(false);
    }
  }, [chatId, scrollToBottom]);

  // Track when user submits a message
  useEffect(() => {
    if (status === 'submitted') {
      setHasSentMessage(true);
      // Auto-scroll when user submits (force scroll)
      autoScrollToBottom(true);
    }
  }, [status, autoScrollToBottom]);

  // Auto-scroll during streaming (like ChatGPT)
  // useEffect(() => {
  //   if (status === 'streaming' && messages.length > 0) {
  //     // Auto-scroll if user is at bottom or near bottom
  //     autoScrollToBottom();
  //   }
  // }, [status, messages, autoScrollToBottom]);

  // Auto-scroll when new messages arrive
  // useEffect(() => {
  //   if (messages.length > 0) {
  //     // Small delay to ensure content is rendered
  //     const timeoutId = setTimeout(() => {
  //       autoScrollToBottom();
  //     }, 50);
      
  //     return () => clearTimeout(timeoutId);
  //   }
  // }, [messages.length, autoScrollToBottom]);

  return {
    containerRef,
    endRef,
    isAtBottom,
    isUserScrolling,
    scrollToBottom,
    autoScrollToBottom,
    onViewportEnter,
    onViewportLeave,
    hasSentMessage,
  };
}
