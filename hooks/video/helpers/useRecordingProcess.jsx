"use client"

import { useCallback } from 'react';
import { RecordingState } from '@/components/custom/video/types';
import { transcribeAudio } from '@/api/job-portal/interview';

// interface UseRecordingProcessProps {
//   onRecordingComplete: (blob: Blob, transcription?: string, audioBlob?: Blob) => void;
//   setRecordingState: (state: RecordingState) => void;
//   setIsTranscribing: (isTranscribing: boolean) => void;
//   getVideoBlob: () => Blob;
//   getAudioBlob: () => Blob | undefined;
//   hasChunks: () => boolean;
//   onError?: (error: string) => void;
// }

export function useRecordingProcess({
  onRecordingComplete,
  setRecordingState,
  setIsTranscribing,
  getVideoBlob,     
  getAudioBlob,
  hasChunks,
  onError
}) {
  const processRecording = useCallback(async () => {
    if (!hasChunks()) {
      setRecordingState(RecordingState.ERROR);
      const errorMsg = "No recording data captured. Please try again.";
      if (onError) onError(errorMsg);
      return;
    }
    
    const videoBlob = getVideoBlob();
    const audioBlob = getAudioBlob();
    
    setRecordingState(RecordingState.PROCESSING);
    
    try {
      setIsTranscribing(true);
      // Send either the separate audio blob or the video blob for transcription
      const blobToTranscribe = audioBlob || videoBlob;
      const transcription = await transcribeAudio(blobToTranscribe);
      setIsTranscribing(false);
      
      onRecordingComplete(videoBlob, transcription, audioBlob);
      setRecordingState(RecordingState.COMPLETED);
    } catch (error) {
      console.error('Error transcribing audio:', error);
      setIsTranscribing(false);
      
      // Still complete the recording even if transcription fails
      onRecordingComplete(videoBlob, undefined, audioBlob);
      setRecordingState(RecordingState.COMPLETED);
    }
  }, [
    onRecordingComplete, 
    setRecordingState, 
    setIsTranscribing, 
    getVideoBlob, 
    getAudioBlob, 
    hasChunks, 
    onError
  ]);
  
  return {
    processRecording
  };
}

