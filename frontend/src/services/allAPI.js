import commonAPI from './commonAPI';
import { buildApiUrl } from './server_url';

/** Submit the "Connect Us" contact form. */
export const connectUsAPI = async (reqBody) =>
  commonAPI('POST', buildApiUrl('submit_form/'), reqBody);

/** Upload a recording for transcription, elaboration and speech synthesis. */
export const transcribeAudioAPI = async (formData) =>
  // FormData sets its own multipart boundary, so the header is passed through
  // rather than defaulting to application/json.
  commonAPI('POST', buildApiUrl('audio_processing/'), formData, {
    'Content-Type': 'multipart/form-data',
  });
