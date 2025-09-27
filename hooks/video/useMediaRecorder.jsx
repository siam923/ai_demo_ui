"use client"

import { useRef, useCallback } from 'react';
import { RecordingState } from '@/components/custom/video/types';
import { useMediaChunks } from './helpers/useMediaChunks';
import { useRecorderSetup } from './helpers/useRecorderSetup';
import { useRecordingProcess } from './helpers/useRecordingProcess';

// interface UseMediaRecorderProps {
//   onRecordingComplete: (blob: Blob, transcription?: string, audioBlob?: Blob) => void;
//   setRecordingState: (state: RecordingState) => void;
//   stream: MediaStream | null;
//   setIsTranscribing: (isTranscribing: boolean) => void;
//   clearTimers: () => void;
//   onError?: (error: string) => void;
//   captureAudioSeparately?: boolean;
// }

export function useMediaRecorder({
  onRecordingComplete,
  setRecordingState,
  stream,
  setIsTranscribing,
  clearTimers,
  onError,
  captureAudioSeparately = false
}) {
  const isProcessingRef = useRef(false);
  
  const {
    resetChunks,
    addChunk,
    addAudioChunk,
    getVideoBlob,
    getAudioBlob,
    hasChunks
  } = useMediaChunks({ captureAudioSeparately });
  
  const {
    mediaRecorderRef,
    audioRecorderRef,
    setupRecorders
  } = useRecorderSetup({
    stream,
    onError,
    captureAudioSeparately,
    addChunk,
    addAudioChunk
  });
  
  const { processRecording } = useRecordingProcess({
    onRecordingComplete,
    setRecordingState,
    setIsTranscribing,
    getVideoBlob,
    getAudioBlob,
    hasChunks,
    onError
  });
  
  const handleMediaRecorderStop = useCallback(async () => {
    await processRecording();
    isProcessingRef.current = false;
  }, [processRecording]);
  
  const startRecording = useCallback(() => {
    if (isProcessingRef.current) {
      console.log("Recording operation already in progress");
      return;
    }
    
    if (!stream || !stream.active) {
      const errorMsg = "No camera stream available. Please set up your camera first.";
      if (onError) onError(errorMsg);
      return;
    }
    
    try {
      isProcessingRef.current = true;
      resetChunks();
      
      const recorders = setupRecorders();
      if (!recorders) {
        isProcessingRef.current = false;
        return;
      }
      
      const { mediaRecorder, audioRecorder } = recorders;
      
      // Set up the stop handler
      mediaRecorder.onstop = handleMediaRecorderStop;
      
      // Start audio recorder if available
      if (audioRecorder) {
        audioRecorder.start(1000);
      }
      
      // Start video recording
      mediaRecorder.start(1000);
      setRecordingState(RecordingState.RECORDING);
      
      isProcessingRef.current = false;
    } catch (error) {
      console.error('Error starting recording:', error);
      setRecordingState(RecordingState.ERROR);
      const errorMsg = "Failed to start recording. Please try again.";
      if (onError) onError(errorMsg);
      isProcessingRef.current = false;
    }
  }, [
    stream, 
    setRecordingState,
    resetChunks, 
    setupRecorders, 
    handleMediaRecorderStop, 
    onError
  ]);
  
  const stopRecording = useCallback(() => {
    clearTimers();
    
    // Stop audio recorder if active
    if (captureAudioSeparately && audioRecorderRef.current && audioRecorderRef.current.state !== 'inactive') {
      try {
        audioRecorderRef.current.stop();
      } catch (error) {
        console.error('Error stopping audio recording:', error);
      }
    }
    
    // Stop video recorder
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
        setRecordingState(RecordingState.STOPPED);
      } catch (error) {
        console.error('Error stopping recording:', error);
        setRecordingState(RecordingState.ERROR);
        const errorMsg = "Failed to stop recording. Please try again.";
        if (onError) onError(errorMsg);
      }
    }
  }, [clearTimers, setRecordingState, onError, captureAudioSeparately]);
  
  return {
    startRecording,
    stopRecording
  };
}
