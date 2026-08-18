/**
 * Values shared across more than one module.
 *
 * Anything that appears in two places, or that a reader would otherwise have to
 * reverse-engineer from a bare number, belongs here.
 */

/** localStorage keys used to keep a browser session stable between visits. */
export const STORAGE_KEYS = {
  userId: 'user_id',
  userIdTimestamp: 'user_id_timestamp',
};

/** How long a generated session id stays valid, in hours. */
export const SESSION_TTL_HOURS = 24;

export const MILLISECONDS_PER_HOUR = 1000 * 60 * 60;

/** Steps shown in the progress indicator, in order. */
export const PIPELINE_STEPS = {
  IDLE: 0,
  RECORD: 1,
  TRANSCRIBE: 2,
  GENERATE: 3,
  PLAY_AUDIO: 4,
};

/** MIME type the recorder produces and the backend expects. */
export const RECORDING_MIME_TYPE = 'audio/mpeg';

/** Filename sent with the recording; the backend does not rely on it. */
export const RECORDING_FILENAME = 'recording.mp3';

/** Results shown per page in the transcript history. */
export const ITEMS_PER_PAGE = 1;

/** Maximum page buttons rendered before the list is windowed. */
export const MAX_VISIBLE_PAGES = 5;

/** How long toast notifications stay on screen, in milliseconds. */
export const TOAST_AUTO_CLOSE_MS = 3000;

/** Speech synthesis parameters for playback of the generated response. */
export const SPEECH_SETTINGS = {
  rate: 1,
  pitch: 1,
  lang: 'en-US',
};

/** The product this app represents; always pre-selected on the contact form. */
export const CURRENT_PRODUCT = 'Voice Genius';
