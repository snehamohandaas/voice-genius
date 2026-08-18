import axios from 'axios';

/**
 * An API call that did not succeed.
 *
 * Carries the real status and the server's error payload so callers can tell a
 * validation failure from an outage, instead of receiving a response-shaped
 * object that looks like success until something later reads a missing field.
 */
export class ApiError extends Error {
  constructor(message, { status, data } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status ?? 0;
    this.data = data ?? null;
  }

  /** True when the server could not be reached at all. */
  get isNetworkError() {
    return this.status === 0;
  }
}

/** Pull the most useful human-readable message out of a DRF error body. */
function describe(data, fallback) {
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (typeof data.error === 'string') return data.error;
  if (typeof data.message === 'string') return data.message;

  const firstField = Object.values(data)[0];
  if (Array.isArray(firstField) && typeof firstField[0] === 'string') return firstField[0];
  return fallback;
}

/**
 * Universal API caller. Resolves with the response on success and rejects with
 * an ApiError otherwise.
 */
const commonAPI = async (httpMethod, url, reqBody, reqHeader) => {
  try {
    return await axios({
      method: httpMethod,
      url,
      data: reqBody,
      headers: reqHeader ?? { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    const status = error.response?.status ?? 0;
    const data = error.response?.data ?? null;
    throw new ApiError(describe(data, error.message), { status, data });
  }
};

export default commonAPI;
