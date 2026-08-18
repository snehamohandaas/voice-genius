import { useCallback, useState } from 'react';
import { v4 as uuid4 } from 'uuid';

import {
  MILLISECONDS_PER_HOUR,
  SESSION_TTL_HOURS,
  STORAGE_KEYS,
} from '../constants';

/** Read the stored session id, or null if it is absent or expired. */
function readStoredSessionId() {
  const storedId = localStorage.getItem(STORAGE_KEYS.userId);
  const storedTimestamp = localStorage.getItem(STORAGE_KEYS.userIdTimestamp);
  if (!storedId || !storedTimestamp) return null;

  const ageHours = (Date.now() - parseInt(storedTimestamp, 10)) / MILLISECONDS_PER_HOUR;
  if (Number.isNaN(ageHours) || ageHours >= SESSION_TTL_HOURS) return null;

  return storedId;
}

/** Mint and persist a new session id. */
function createSessionId() {
  const newId = uuid4();
  localStorage.setItem(STORAGE_KEYS.userId, newId);
  localStorage.setItem(STORAGE_KEYS.userIdTimestamp, Date.now().toString());
  return newId;
}

/**
 * Provides a session id that groups a visitor's recordings on the backend.
 *
 * The id is random and rotates every SESSION_TTL_HOURS, so it identifies a
 * browsing session rather than a person, and the server-side data it points at
 * expires with it.
 */
export default function useSessionId() {
  const [sessionId, setSessionId] = useState(() => readStoredSessionId() ?? createSessionId());

  /** Discard the current session and start a fresh one. */
  const resetSessionId = useCallback(() => {
    setSessionId(createSessionId());
  }, []);

  return { sessionId, resetSessionId };
}
