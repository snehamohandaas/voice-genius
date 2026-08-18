import { useEffect, useState } from 'react';

const DOT_INTERVAL_MS = 500;
const MAX_DOTS = 3;

/** Spinner with an animated ellipsis, shown while a request is in flight. */
export default function Loader({ text, subtext }) {
  const [dots, setDots] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((previous) => (previous.length >= MAX_DOTS ? '' : `${previous}.`));
    }, DOT_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-center min-h-0 md:min-h-[100px] lg:min-h-[200px]"
    >
      <div className="flex flex-col items-center space-y-3 p-8 max-w-md mx-auto text-center">
        <div className="flex items-center justify-center">
          <div className="relative">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <div className="absolute inset-0 w-10 h-10 border-2 border-blue-200 border-t-transparent rounded-full animate-ping" />
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-2xl font-semibold text-blue-600">
            {text}
            {dots}
          </h3>
          {subtext && <p className="text-sm text-gray-500 max-w-xs leading-relaxed">{subtext}</p>}
        </div>
      </div>
    </div>
  );
}
