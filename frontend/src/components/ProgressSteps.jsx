import { Mic, RefreshCw, Sparkles, Volume2 } from 'lucide-react';

import { PIPELINE_STEPS } from '../constants';

const STEPS = [
  { step: PIPELINE_STEPS.RECORD, label: 'Record', icon: Mic },
  { step: PIPELINE_STEPS.TRANSCRIBE, label: 'Transcribe', icon: RefreshCw },
  { step: PIPELINE_STEPS.GENERATE, label: 'Generate', icon: Sparkles },
  { step: PIPELINE_STEPS.PLAY_AUDIO, label: 'Play Audio', icon: Volume2 },
];

/** Horizontal indicator showing how far a recording has progressed. */
export default function ProgressSteps({ currentStep }) {
  return (
    <div className="flex items-center justify-center">
      {STEPS.map((item, index) => {
        const isReached = currentStep >= item.step;
        const Icon = item.icon;

        return (
          <div key={item.step} className="flex items-center">
            <div className="flex flex-col">
              <div className="flex items-center">
                <div
                  className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center border-2 ${
                    isReached
                      ? 'bg-blue-100 text-blue-500 border-blue-500'
                      : 'bg-gray-100 text-gray-400 border-gray-400'
                  }`}
                >
                  <Icon className="w-5 h-5 md:w-6 md:h-6" />
                </div>

                {index < STEPS.length - 1 && (
                  <div
                    className={`h-0.5 w-8 md:w-14 mx-0 md:mx-2 ${
                      isReached ? 'bg-blue-400' : 'bg-gray-300'
                    }`}
                  />
                )}
              </div>

              <span
                className={`text-xs md:text-sm font-medium ${
                  isReached ? 'text-blue-500' : 'text-gray-500'
                } ${item.step > PIPELINE_STEPS.RECORD ? '-ms-1' : ''}`}
              >
                {item.label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
