import { useCallback, useEffect, useRef } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';

import useContactForm from '../hooks/useContactForm';
import FloatingLabelInput from './FloatingLabelInput';
import ProductSelector from './ProductSelector';

const EMAIL_PATTERN = '[a-zA-Z0-9_\\-\\.]+@[a-zA-Z0-9_\\-\\.]+\\.[a-zA-Z]{2,5}';

/** Contact form shown in a modal over the page. */
export default function ContactModal({ onClose }) {
  const recaptchaRef = useRef(null);
  const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

  const handleSuccess = useCallback(() => {
    recaptchaRef.current?.reset();
    onClose();
  }, [onClose]);

  const {
    formData,
    isSubmitting,
    handleInputChange,
    handleProjectChange,
    setRecaptchaToken,
    handleSubmit,
  } = useContactForm({ onSuccess: handleSuccess });

  // Stop the page behind the modal from scrolling, and close on Escape.
  useEffect(() => {
    const previousOverflow = document.body.style.overflowY;
    document.body.style.overflowY = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflowY = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 overflow-y-auto">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Connect with us"
        className="bg-white mx-2 md:mx-auto my-3 p-5 rounded-md shadow-lg max-w-5xl relative"
      >
        <div className="flex justify-end">
          <button
            type="button"
            aria-label="Close"
            className="text-3xl leading-none cursor-pointer text-gray-400 hover:text-black bg-transparent border-0"
            onClick={onClose}
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col items-center gap-4 mx-auto">
          <div className="flex flex-col md:flex-row gap-3 md:gap-8 w-11/12">
            <FloatingLabelInput
              id="floating_fname"
              name="first_name"
              label="First Name"
              value={formData.first_name}
              onChange={handleInputChange}
              required
            />
            <FloatingLabelInput
              id="floating_lname"
              name="last_name"
              label="Last Name"
              value={formData.last_name}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="flex flex-col md:flex-row gap-3 md:gap-8 w-11/12">
            <FloatingLabelInput
              id="floating_cname"
              name="company"
              label="Company Name"
              value={formData.company}
              onChange={handleInputChange}
              required
            />
            <FloatingLabelInput
              id="floating_email"
              name="email"
              label="Email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              required
              pattern={EMAIL_PATTERN}
            />
          </div>

          <ProductSelector selected={formData.project} onToggle={handleProjectChange} />

          {siteKey ? (
            <ReCAPTCHA ref={recaptchaRef} sitekey={siteKey} onChange={setRecaptchaToken} />
          ) : (
            <p className="text-sm text-amber-700">
              VITE_RECAPTCHA_SITE_KEY is not configured, so the form cannot be submitted.
            </p>
          )}

          <textarea
            name="message"
            aria-label="Message"
            placeholder="Enter Your Message..."
            required
            value={formData.message}
            onChange={handleInputChange}
            className="resize-none h-24 overflow-y-auto w-11/12 p-1 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 text-white shadow-md shadow-blue-600/25 transition-all duration-300 p-2 text-lg border-none rounded-md cursor-pointer w-11/12"
          >
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </button>
        </form>
      </div>
    </div>
  );
}
