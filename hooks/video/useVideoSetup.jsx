"use client"
import { useState, useRef, useCallback } from 'react';
import { toast } from 'sonner';

// interface UseVideoSetupProps {
//   onError?: (error: string) => void;
// }

export function useVideoSetup({ onError } = {}) {
  const [stream, setStream] = useState(null);
  const [error, setError] = useState(null);
  const videoRef = useRef(null);
  const isProcessingRef = useRef(false);
  
  const setupCamera = useCallback(async () => {
    try {
      // If already processing, don't try to get camera again
      if (isProcessingRef.current) {
        console.log("Using existing active stream");
        return stream;
      }
      
      // If we already have a valid stream, return it
      if (stream && stream.active && stream.getVideoTracks().some(track => track.readyState === 'live')) {
        console.log("Using existing active stream");
        return stream;
      }
      
      isProcessingRef.current = true;
      setError(null);
      
      console.log("Attempting to get user media...");
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      
      console.log("User media obtained successfully");
      setStream(mediaStream);
      
      if (videoRef.current) {
        console.log("Setting video source to stream");
        videoRef.current.srcObject = mediaStream;
        
        try {
          await videoRef.current.play();
          console.log("Video is now playing");
        } catch (e) {
          console.error("Error playing video:", e);
          const errorMsg = "Unable to play video stream. Please check your browser settings.";
          setError(errorMsg);
          if (onError) onError(errorMsg);
        }
      }
      
      toast.success('Camera and microphone are ready.');
      isProcessingRef.current = false;
      return mediaStream;
    } catch (err) {
      console.error('Error accessing camera or microphone:', err);
      isProcessingRef.current = false;
      
      let errorMessage = "Could not access camera or microphone. Please check permissions.";
      
      if (err instanceof DOMException) {
        if (err.name === 'NotFoundError') {
          errorMessage = "No camera or microphone detected. Please connect a device and try again.";
        } else if (err.name === 'NotAllowedError') {
          errorMessage = "Camera or microphone access denied. Please grant permission in your browser settings.";
        } else if (err.name === 'AbortError') {
          errorMessage = "Hardware error occurred while accessing camera or microphone.";
        }
      }
      
      setError(errorMessage);
      if (onError) {
        onError(errorMessage);
      }
      
      toast.error(errorMessage);
      return null;
    }
  }, [stream, onError]);
  
  const cleanup = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => {
        if (track.readyState === 'live') {
          track.stop();
        }
      });
    }
  }, [stream]);
  
  return {
    stream,
    error,
    videoRef,
    setupCamera,
    cleanup,
    setError
  };
}
