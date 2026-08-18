import { describe, expect, it } from 'vitest';

import { buildApiUrl, serverOrigin } from './server_url';

describe('buildApiUrl', () => {
  it('places every endpoint under the /api/ prefix', () => {
    expect(buildApiUrl('submit_form/')).toBe(`${serverOrigin}/api/submit_form/`);
    expect(buildApiUrl('audio_processing/')).toBe(`${serverOrigin}/api/audio_processing/`);
  });

  it('produces a URL that parses and keeps the path intact', () => {
    const parsed = new URL(buildApiUrl('submit_form/'));

    expect(parsed.pathname).toBe('/api/submit_form/');
    expect(parsed.protocol).toMatch(/^https?:$/);
  });

  it('never emits a doubled slash when the path is already absolute', () => {
    expect(buildApiUrl('/submit_form/')).toBe(`${serverOrigin}/api/submit_form/`);
    expect(buildApiUrl('///submit_form/')).not.toContain('//submit_form');
  });

  it('exposes an origin with no trailing slash', () => {
    expect(serverOrigin.endsWith('/')).toBe(false);
  });
});
