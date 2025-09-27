"use client"

import { useRef } from 'react';

// interface UseMediaChunksProps {
//   captureAudioSeparately?: boolean;
// }

export function useMediaChunks({ captureAudioSeparately = false }) {
  const chunksRef = useRef([]);
  const audioChunksRef = useRef([]);

  const resetChunks = () => {
    chunksRef.current = [];
    audioChunksRef.current = [];
  };
  
  const addChunk = (data) => {
    if (data.size > 0) {
      chunksRef.current.push(data);
    }
  };
  
  const addAudioChunk = (data) => {
    if (captureAudioSeparately && data.size > 0) {
      audioChunksRef.current.push(data);
    }
  };
  
  const getVideoBlob = () => {
    return new Blob(chunksRef.current, { type: 'video/webm' });
  };
  
  const getAudioBlob = () => {
    if (captureAudioSeparately && audioChunksRef.current.length > 0) {
      return new Blob(audioChunksRef.current, { type: 'audio/webm' });
    }
    return undefined;
  };
  
  return {
    resetChunks,
    addChunk,
    addAudioChunk,
    getVideoBlob,
    getAudioBlob,
    hasChunks: () => chunksRef.current.length > 0,
    hasAudioChunks: () => audioChunksRef.current.length > 0
  };
}
