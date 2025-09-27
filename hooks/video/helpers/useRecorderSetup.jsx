"use client"

import { useRef, useCallback } from 'react';

// interface UseRecorderSetupProps {
//   stream: MediaStream | null;
//   onError?: (error: string) => void;
//   captureAudioSeparately?: boolean;
//   addChunk: (data: Blob) => void;
//   addAudioChunk: (data: Blob) => void;
// }

export function useRecorderSetup({
  stream,
  onError,
  captureAudioSeparately = false,
  addChunk,
  addAudioChunk
}) {
  const mediaRecorderRef = useRef(null);
  const audioRecorderRef = useRef(null);
  
  const handleMediaRecorderError = useCallback((event) => {
    console.error("Media Recorder error:", event);
    const errorMsg = "An error occurred during recording. Please try again.";
    if (onError) onError(errorMsg);
  }, [onError]);
  
  const setupRecorders = useCallback(() => {
    if (!stream || !stream.active) {
      return null;
    }
    
    try {
      // Set up video recorder
      const mediaRecorder = new MediaRecorder(stream);
      
      mediaRecorder.ondataavailable = (event) => {
        addChunk(event.data);
      };
      
      mediaRecorder.onerror = handleMediaRecorderError;
      mediaRecorderRef.current = mediaRecorder;
      
      // Set up separate audio recorder if needed
      if (captureAudioSeparately) {
        const audioStream = new MediaStream(stream.getAudioTracks());
        const audioRecorder = new MediaRecorder(audioStream);
        
        audioRecorder.ondataavailable = (event) => {
          addAudioChunk(event.data);
        };
        
        audioRecorder.onerror = (event) => {
          console.error("Audio Recorder error:", event);
          // Continue with video recording even if audio fails
        };
        
        audioRecorderRef.current = audioRecorder;
      }
      
      return {
        mediaRecorder,
        audioRecorder: captureAudioSeparately ? audioRecorderRef.current : null
      };
    } catch (error) {
      console.error('Error setting up recorders:', error);
      const errorMsg = "Failed to initialize recording. Please try again.";
      if (onError) onError(errorMsg);
      return null;
    }
  }, [stream, captureAudioSeparately, addChunk, addAudioChunk, handleMediaRecorderError, onError]);
  
  return {
    mediaRecorderRef,
    audioRecorderRef,
    setupRecorders
  };
}
