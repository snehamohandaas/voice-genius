import { useCallback, useEffect, useState } from 'react';

import { SPEECH_SETTINGS } from '../constants';

const isSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

/**
 * Speaks text with the Web Speech API and tracks play/pause state.
 *
 * `hasStarted` distinguishes "never played" from "paused", which the UI uses to
 * decide whether to offer a pause/resume control at all.
 */
export default function useSpeechPlayback({ onPlay, onStop } = {}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const cancel = useCallback(() => {
    if (isSupported()) window.speechSynthesis.cancel();
    setIsPlaying(false);
    setHasStarted(false);
  }, []);

  const play = useCallback(
    (text) => {
      if (!isSupported() || !text) return;

      // Stop anything already speaking so utterances cannot overlap.
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = SPEECH_SETTINGS.rate;
      utterance.pitch = SPEECH_SETTINGS.pitch;
      utterance.lang = SPEECH_SETTINGS.lang;
      utterance.onend = () => {
        setIsPlaying(false);
        setHasStarted(false);
        onStop?.();
      };

      window.speechSynthesis.speak(utterance);
      setIsPlaying(true);
      setHasStarted(true);
      onPlay?.();
    },
    [onPlay, onStop],
  );

  const togglePause = useCallback(() => {
    if (!isSupported()) return;

    if (isPlaying) {
      window.speechSynthesis.pause();
      setIsPlaying(false);
      onStop?.();
    } else {
      window.speechSynthesis.resume();
      setIsPlaying(true);
      onPlay?.();
    }
  }, [isPlaying, onPlay, onStop]);

  // Speech continues after unmount unless it is explicitly cancelled.
  useEffect(() => {
    return () => {
      if (isSupported()) window.speechSynthesis.cancel();
    };
  }, []);

  return { isPlaying, hasStarted, play, togglePause, cancel, isSupported: isSupported() };
}
