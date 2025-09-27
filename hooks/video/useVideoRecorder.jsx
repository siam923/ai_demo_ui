"use client"
import { useState, useCallback } from 'react';
import { RecordingState } from '@/components/custom/video/types';
import { useVideoSetup } from './useVideoSetup';
import { useRecordingState } from './useRecordingState';
import { useMediaRecorder } from './useMediaRecorder';

// interface UseVideoRecorderProps {
//   onAnswer: (answer: Blob, transcription?: string, audioBlob?: Blob) => void;
//   maxDuration?: number; // maximum recording duration in seconds
//   autoSubmit?: boolean; // automatically submit when reaching max duration
//   onError?: (error: string) => void; // callback for handling errors
//   captureAudioSeparately?: boolean; // whether to capture audio as a separate blob
// }

export function useVideoRecorder({ 
  onAnswer, 
  maxDuration = 60, 
  autoSubmit = false,
  onError,
  captureAudioSeparately = false
}) {
  const [recordedVideo, setRecordedVideo] = useState(null);
  
  // Use our custom hooks
  const {
    stream,
    error,
    videoRef,
    setupCamera,
    cleanup: cleanupCamera,
    setError
  } = useVideoSetup({ onError });
  
  const {
    recordingState,
    setRecordingState,
    remainingTime,
    isTranscribing,
    setIsTranscribing,
    startTimer,
    clearTimers
  } = useRecordingState({
    maxDuration,
    autoSubmit,
    onTimeComplete: () => {
      if (recordingState === RecordingState.RECORDING) {
        stopRecording();
      }
    }
  });
  
  const handleRecordingComplete = useCallback((blob, transcription, audioBlob) => {
    const videoUrl = URL.createObjectURL(blob);
    setRecordedVideo(videoUrl);
    onAnswer(blob, transcription, audioBlob);
  }, [onAnswer]);
  
  const {
    startRecording: startMediaRecording,
    stopRecording
  } = useMediaRecorder({
    onRecordingComplete: handleRecordingComplete,
    setRecordingState,
    stream,
    setIsTranscribing,
    clearTimers,
    onError,
    captureAudioSeparately
  });
  
  const startRecording = useCallback(() => {
    startMediaRecording();
    startTimer();
  }, [startMediaRecording, startTimer]);
  
  const resetRecording = useCallback(() => {
    if (recordingState === RecordingState.COMPLETED) {
      return; // Don't allow reset if completed
    }
    
    setRecordedVideo(null);
    setRecordingState(RecordingState.READY);
    setError(null);
    
    if (videoRef.current && stream && stream.active) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(e => {
        console.error("Error playing video:", e);
        const errorMsg = "Unable to play video stream. Please check your browser settings.";
        setError(errorMsg);
        if (onError) onError(errorMsg);
      });
    }
  }, [recordingState, setRecordingState, setError, stream, videoRef, onError]);
  
  const cleanup = useCallback(() => {
    cleanupCamera();
    clearTimers();
  }, [cleanupCamera, clearTimers]);
  
  // Add handleTimeComplete to fix the build error
  const handleTimeComplete = useCallback(() => {
    console.log("Time complete - stopping recording");
    stopRecording();
  }, [stopRecording]);

  return {
    recordingState,
    stream,
    recordedVideo,
    isTranscribing,
    remainingTime,
    videoRef,
    error,
    
    setupCamera,
    startRecording,
    stopRecording,
    resetRecording,
    handleTimeComplete,
    cleanup
  };
}
