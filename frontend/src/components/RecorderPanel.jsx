import { Mic, MicOff } from 'lucide-react';

const WAVEFORM_BAR_COUNT = 20;
const WAVEFORM_STAGGER_SECONDS = 0.05;

/** Animated bars shown while the microphone is live. */
function Waveform() {
  return (
    <div className="flex justify-center space-x-1 h-6">
      {Array.from({ length: WAVEFORM_BAR_COUNT }, (_, index) => (
        <span
          key={index}
          className="w-1 bg-pink-500 animate-wave"
          style={{ animationDelay: `${index * WAVEFORM_STAGGER_SECONDS}s`, height: '100%' }}
        />
      ))}
    </div>
  );
}

/** The idle/recording card: prompts the visitor and starts or stops capture. */
export default function RecorderPanel({ isRecording, error, onStart, onStop }) {
  return (
    <div className="space-y-8 mt-10">
      <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 px-8 md:px-48 py-8 md:py-14 border w-full border-gray-100">
        <div className="text-center space-y-6">
          <div className="w-28 h-28 md:w-32 md:h-32 mx-auto bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center">
            <Mic
              className={`w-14 h-14 md:w-16 md:h-16 ${
                isRecording ? 'text-red-500 animate-pulse' : 'text-blue-600'
              }`}
            />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-gray-900">
              {isRecording ? 'Recording...' : 'Ready to Record'}
            </h2>

            {isRecording && <Waveform />}

            <p className="text-gray-600 max-w-md mx-auto">
              {isRecording
                ? 'Speak clearly into your microphone. Click stop when finished.'
                : 'Click the record button below to start. Your voice will be transcribed automatically.'}
            </p>

            {error && (
              <p role="alert" className="text-red-600 font-medium">
                {error}
              </p>
            )}
          </div>

          <div className="flex justify-center">
            {isRecording ? (
              <button
                type="button"
                onClick={onStop}
                className="px-8 py-3 md:px-12 md:py-4 flex items-center gap-2 rounded-full font-medium md:font-semibold text-md md:text-lg transition-all duration-200 shadow-lg bg-red-500 hover:bg-red-600 text-white shadow-red-500/25"
              >
                <MicOff className="w-5 h-5 md:w-6 md:h-6" />
                Stop Recording
              </button>
            ) : (
              <button
                type="button"
                onClick={onStart}
                className="px-8 py-3 md:px-12 md:py-4 flex items-center gap-2 rounded-full font-medium md:font-semibold text-md md:text-lg transition-all duration-200 shadow-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-blue-600/25"
              >
                <Mic className="w-5 h-5 md:w-6 md:h-6" />
                Start Recording
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
