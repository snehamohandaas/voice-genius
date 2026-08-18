import { useState } from 'react';

import ContactModal from './ContactModal';

/** Fixed top bar with branding and the contact form trigger. */
export default function Header() {
  const [isContactOpen, setIsContactOpen] = useState(false);

  return (
    <div className="relative">
      <nav className="fixed w-full z-50 px-6 py-4 bg-white shadow-md">
        <div className="flex justify-between items-center">
          <a href="/">
            <img src="/logo/pfact_logo.png" alt="Pfactorial Technologies" className="h-5" />
          </a>

          <h1 className="text-3xl font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent hidden md:block">
            Voice Genius
          </h1>

          <button
            type="button"
            onClick={() => setIsContactOpen(true)}
            className="px-6 py-2 shadow-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-blue-600/25 rounded-full transition-all duration-300 transform hover:scale-105"
          >
            Connect Us
          </button>
        </div>
      </nav>

      {isContactOpen && <ContactModal onClose={() => setIsContactOpen(false)} />}
    </div>
  );
}
