import { useCallback, useEffect, useState } from 'react';

import ConversationPanel from '../components/ConversationPanel';
import Footer from '../components/Footer';
import ProgressSteps from '../components/ProgressSteps';
import RecorderPanel from '../components/RecorderPanel';
import { ITEMS_PER_PAGE, PIPELINE_STEPS } from '../constants';
import useAudioRecorder from '../hooks/useAudioRecorder';
import useSessionId from '../hooks/useSessionId';
import useSpeechPlayback from '../hooks/useSpeechPlayback';
import useVoicePipeline from '../hooks/useVoicePipeline';

/** The single page: record a clip, then read and hear the generated response. */
export default function Home() {
  const { sessionId } = useSessionId();
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const pipeline = useVoicePipeline({ sessionId });
  const { setCurrentStep } = pipeline;

  const playback = useSpeechPlayback({
    onPlay: useCallback(() => setCurrentStep(PIPELINE_STEPS.PLAY_AUDIO), [setCurrentStep]),
    onStop: useCallback(() => setCurrentStep(PIPELINE_STEPS.GENERATE), [setCurrentStep]),
  });

  const handleRecordingComplete = useCallback(
    (blob) => {
      setHasSubmitted(true);
      setCurrentPage(1);
      pipeline.submitRecording(blob);
    },
    [pipeline],
  );

  const recorder = useAudioRecorder({ onRecordingComplete: handleRecordingComplete });

  const handleStart = useCallback(async () => {
    const started = await recorder.startRecording();
    if (started) setCurrentStep(PIPELINE_STEPS.RECORD);
  }, [recorder, setCurrentStep]);

  const handleReset = useCallback(() => {
    playback.cancel();
    pipeline.reset();
    setHasSubmitted(false);
    setCurrentPage(1);
  }, [pipeline, playback]);

  // A new result set arrives at page one; stop any speech from the previous one.
  useEffect(() => {
    playback.cancel();
    // Intentionally keyed on the conversation only: re-running when `playback`
    // changes identity would cancel speech the moment it starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pipeline.conversation]);

  const totalPages = Math.ceil(pipeline.conversation.length / ITEMS_PER_PAGE);
  const currentItem = pipeline.conversation[(currentPage - 1) * ITEMS_PER_PAGE];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-indigo-50 pt-16 overflow-x-hidden">
      <div className="max-w-4xl flex-grow mx-0 md:mx-auto px-6 py-8">
        <ProgressSteps currentStep={pipeline.currentStep} />

        {hasSubmitted ? (
          <ConversationPanel
            item={currentItem}
            isProcessing={pipeline.isProcessing}
            errorMessage={pipeline.errorMessage}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            playback={playback}
            onReset={handleReset}
          />
        ) : (
          <RecorderPanel
            isRecording={recorder.isRecording}
            error={recorder.error}
            onStart={handleStart}
            onStop={recorder.stopRecording}
          />
        )}
      </div>

      <Footer />
    </div>
  );
}
