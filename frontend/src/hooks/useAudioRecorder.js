import { useCallback, useEffect, useRef, useState } from 'react';

import { RECORDING_MIME_TYPE } from '../constants';

/**
 * Wraps MediaRecorder and the microphone permission prompt.
 *
 * `onRecordingComplete` is called with the finished Blob. The recorder and its
 * chunks live in refs rather than state: they are mutable instance data, not
 * something the UI renders, and keeping them out of state avoids a re-render
 * per audio chunk.
 */
export default function useAudioRecorder({ onRecordingComplete }) {
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState(null);

  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);
  const completeRef = useRef(onRecordingComplete);

  // Keep the latest callback without restarting an in-flight recording.
  useEffect(() => {
    completeRef.current = onRecordingComplete;
  }, [onRecordingComplete]);

  const releaseStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  const startRecording = useCallback(async () => {
    setError(null);

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Audio recording is not supported in this browser.');
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        releaseStream();
        const blob = new Blob(chunksRef.current, { type: RECORDING_MIME_TYPE });
        chunksRef.current = [];
        completeRef.current?.(blob);
      };

      recorder.start();
      recorderRef.current = recorder;
      streamRef.current = stream;
      setIsRecording(true);
      return true;
    } catch {
      // The browser does not distinguish a denied prompt from a missing device
      // in a way worth surfacing separately here.
      setError('Microphone access was denied or no microphone is available.');
      releaseStream();
      return false;
    }
  }, [releaseStream]);

  const stopRecording = useCallback(() => {
    if (recorderRef.current?.state === 'recording') {
      recorderRef.current.stop();
    }
    recorderRef.current = null;
    setIsRecording(false);
  }, []);

  // Never leave the microphone open after the component goes away.
  useEffect(() => {
    return () => {
      if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
      releaseStream();
    };
  }, [releaseStream]);

  return { isRecording, error, startRecording, stopRecording };
}
