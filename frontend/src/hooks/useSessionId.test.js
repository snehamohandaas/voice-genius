import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MILLISECONDS_PER_HOUR, SESSION_TTL_HOURS, STORAGE_KEYS } from '../constants';
import useSessionId from './useSessionId';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

describe('useSessionId', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('mints a UUID the backend will accept when none is stored', () => {
    const { result } = renderHook(() => useSessionId());

    expect(result.current.sessionId).toMatch(UUID_PATTERN);
    expect(localStorage.getItem(STORAGE_KEYS.userId)).toBe(result.current.sessionId);
  });

  it('reuses a stored id that is still within its lifetime', () => {
    const existing = '11111111-2222-4333-8444-555555555555';
    localStorage.setItem(STORAGE_KEYS.userId, existing);
    localStorage.setItem(STORAGE_KEYS.userIdTimestamp, Date.now().toString());

    const { result } = renderHook(() => useSessionId());

    expect(result.current.sessionId).toBe(existing);
  });

  it('rotates the id once it is past its lifetime', () => {
    const expired = '11111111-2222-4333-8444-555555555555';
    const staleTimestamp = Date.now() - (SESSION_TTL_HOURS + 1) * MILLISECONDS_PER_HOUR;
    localStorage.setItem(STORAGE_KEYS.userId, expired);
    localStorage.setItem(STORAGE_KEYS.userIdTimestamp, staleTimestamp.toString());

    const { result } = renderHook(() => useSessionId());

    expect(result.current.sessionId).not.toBe(expired);
    expect(result.current.sessionId).toMatch(UUID_PATTERN);
  });

  it('recovers from a corrupt timestamp rather than reusing the id forever', () => {
    localStorage.setItem(STORAGE_KEYS.userId, 'old-id');
    localStorage.setItem(STORAGE_KEYS.userIdTimestamp, 'not-a-number');

    const { result } = renderHook(() => useSessionId());

    expect(result.current.sessionId).toMatch(UUID_PATTERN);
  });
});
