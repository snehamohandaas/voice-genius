import { Pause, Play, Volume2 } from 'lucide-react';

import Loader from './Loader';
import Pagination from './Pagination';

/** Playback controls for the generated response. */
function PlaybackControls({ isPlaying, hasStarted, onPlay, onTogglePause }) {
  return (
    <div className="flex items-center justify-end space-x-2 me-2">
      <button
        type="button"
        onClick={onPlay}
        className="px-3 py-2 bg-green-100 hover:bg-green-200 text-green-600 rounded-2xl transition-colors border-0"
      >
        <span className="flex items-center gap-1 font-medium">
          <Volume2 className="w-5 h-5" />
          Play
        </span>
      </button>

      {hasStarted && (
        <button
          type="button"
          onClick={onTogglePause}
          className={`px-3 py-2 rounded-2xl transition-colors ${
            isPlaying
              ? 'bg-yellow-100 hover:bg-yellow-200 text-yellow-600'
              : 'bg-green-100 hover:bg-green-200 text-green-600'
          }`}
        >
          <span className="flex items-center gap-1 font-medium">
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            {isPlaying ? 'Pause' : 'Resume'}
          </span>
        </button>
      )}
    </div>
  );
}

/** The result card: transcription, generated response, playback and pager. */
export default function ConversationPanel({
  item,
  isProcessing,
  errorMessage,
  currentPage,
  totalPages,
  onPageChange,
  playback,
  onReset,
}) {
  const showResult = Boolean(item) && !isProcessing && !errorMessage;

  return (
    <div className="space-y-8 mt-3">
      <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 p-5 border min-w-0 md:min-w-[700px] lg:min-w-[800px] w-full border-gray-100">
        {showResult && (
          <>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-gray-800">Transcription :</h3>
              <div className="bg-blue-50 rounded-2xl px-6 py-4 border-l-4 border-blue-500">
                <p className="text-gray-800 leading-relaxed">{item.transcription}</p>
              </div>
            </div>

            <div className="space-y-2 mt-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-800">Generated Response :</h3>
                <PlaybackControls
                  isPlaying={playback.isPlaying}
                  hasStarted={playback.hasStarted}
                  onPlay={() => playback.play(item.generatedResponse)}
                  onTogglePause={playback.togglePause}
                />
              </div>
              <div className="bg-green-50 rounded-2xl px-6 py-4 border-l-4 border-green-500">
                <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
                  {item.generatedResponse}
                </p>
              </div>
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onChange={onPageChange}
            />
          </>
        )}

        {isProcessing && <Loader text="Generating." />}

        {errorMessage && !isProcessing && (
          <div className="min-h-0 md:min-h-[100px] lg:min-h-[200px] flex items-center justify-center">
            <div role="alert" className="text-red-600 text-center font-semibold px-4">
              <h2 className="text-2xl">Something went wrong</h2>
              <p className="text-md mt-2 text-gray-600">{errorMessage}</p>
            </div>
          </div>
        )}

        {!isProcessing && (
          <div className="flex justify-center items-center mt-2">
            <button
              type="button"
              className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg transition-colors flex gap-1 items-center text-gray-700 text-sm font-medium"
              onClick={onReset}
            >
              Start over
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
