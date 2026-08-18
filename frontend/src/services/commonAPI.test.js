import axios from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import commonAPI, { ApiError } from './commonAPI';

vi.mock('axios');

describe('commonAPI', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('resolves with the response on success', async () => {
    axios.mockResolvedValue({ status: 200, data: { ok: true } });

    const response = await commonAPI('POST', '/x', { a: 1 });

    expect(response.data).toEqual({ ok: true });
  });

  it('rejects with the real status instead of a success-shaped object', async () => {
    axios.mockRejectedValue({ response: { status: 502, data: { error: 'Transcription failed.' } } });

    await expect(commonAPI('POST', '/x')).rejects.toBeInstanceOf(ApiError);
    await expect(commonAPI('POST', '/x')).rejects.toMatchObject({
      status: 502,
      message: 'Transcription failed.',
    });
  });

  it('surfaces the first field error from a DRF validation body', async () => {
    axios.mockRejectedValue({
      response: { status: 400, data: { user_id: ['Must be a valid UUID.'] } },
    });

    await expect(commonAPI('POST', '/x')).rejects.toMatchObject({
      status: 400,
      message: 'Must be a valid UUID.',
    });
  });

  it('flags an unreachable server as a network error', async () => {
    axios.mockRejectedValue(new Error('Network Error'));

    try {
      await commonAPI('POST', '/x');
      expect.unreachable('commonAPI should have thrown');
    } catch (error) {
      expect(error.isNetworkError).toBe(true);
      expect(error.status).toBe(0);
    }
  });

  it('defaults to a JSON content type but lets the caller override it', async () => {
    axios.mockResolvedValue({ status: 200, data: {} });

    await commonAPI('POST', '/x', {});
    expect(axios.mock.calls[0][0].headers).toEqual({ 'Content-Type': 'application/json' });

    await commonAPI('POST', '/x', {}, { 'Content-Type': 'multipart/form-data' });
    expect(axios.mock.calls[1][0].headers).toEqual({ 'Content-Type': 'multipart/form-data' });
  });
});
