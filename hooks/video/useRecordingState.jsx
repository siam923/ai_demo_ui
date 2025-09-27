"use client"

import { useState, useRef, useCallback, useEffect } from 'react';
import { RecordingState } from '@/components/custom/video/types';

// export interface UseRecordingStateProps {
//   maxDuration?: number;
//   autoSubmit?: boolean;
//   onTimeComplete?: () => void;
// }

export function useRecordingState({
  maxDuration = 60,
  autoSubmit = false,
  onTimeComplete
}) {
  const [recordingState, setRecordingState] = useState(RecordingState.READY);
  const [remainingTime, setRemainingTime] = useState(maxDuration);
  const [isTranscribing, setIsTranscribing] = useState(false);
  
  const timerRef = useRef(null);
  const countdownIntervalRef = useRef(null);
  
  // Reset timer when max duration changes
  useEffect(() => {
    setRemainingTime(maxDuration);
  }, [maxDuration]);
  
  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, []);
  
  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
  }, []);
  
  const startTimer = useCallback(() => {
    clearTimers();
    
    setRemainingTime(maxDuration);
    
    countdownIntervalRef.current = window.setInterval(() => {
      setRemainingTime(prevTime => {
        if (prevTime <= 1) {
          // Always call onTimeComplete when time runs out
          if (onTimeComplete) {
            onTimeComplete();
          }
          
          clearTimers();
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);
  }, [maxDuration, onTimeComplete, clearTimers]);
  
  return {
    recordingState,
    setRecordingState,
    remainingTime,
    isTranscribing,
    setIsTranscribing,
    startTimer,
    clearTimers
  };
}

