import { useCallback, useState } from 'react';

import { PIPELINE_STEPS, RECORDING_FILENAME } from '../constants';
import { transcribeAudioAPI } from '../services/allAPI';

/**
 * Drives one pass of the record -> transcribe -> generate pipeline.
 *
 * Owns the request lifecycle and the resulting conversation history so the page
 * component only has to render what it is given.
 */
export default function useVoicePipeline({ sessionId }) {
  const [conversation, setConversation] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [currentStep, setCurrentStep] = useState(PIPELINE_STEPS.IDLE);

  const reset = useCallback(() => {
    setConversation([]);
    setIsProcessing(false);
    setErrorMessage(null);
    setCurrentStep(PIPELINE_STEPS.IDLE);
  }, []);

  const submitRecording = useCallback(
    async (blob) => {
      setIsProcessing(true);
      setErrorMessage(null);
      setCurrentStep(PIPELINE_STEPS.TRANSCRIBE);

      const formData = new FormData();
      formData.append('file', blob, RECORDING_FILENAME);
      formData.append('user_id', sessionId);

      try {
        const response = await transcribeAudioAPI(formData);
        const items = response.data?.data_to_show;

        if (!Array.isArray(items) || items.length === 0) {
          throw new Error('The server returned no transcription for this recording.');
        }

        setConversation(
          items.map((item) => ({
            transcription: item.transcription,
            generatedResponse: item.generated_text,
          })),
        );
        setCurrentStep(PIPELINE_STEPS.GENERATE);
      } catch (error) {
        // A failed request is reported as a failure. It is never turned into an
        // empty-but-successful result, which would read as "you said nothing".
        setErrorMessage(error.message || 'Something went wrong. Please try again.');
        setConversation([]);
        setCurrentStep(PIPELINE_STEPS.IDLE);
      } finally {
        setIsProcessing(false);
      }
    },
    [sessionId],
  );

  return {
    conversation,
    isProcessing,
    errorMessage,
    currentStep,
    setCurrentStep,
    submitRecording,
    reset,
  };
}
