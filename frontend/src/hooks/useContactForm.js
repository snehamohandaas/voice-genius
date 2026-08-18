import { useCallback, useState } from 'react';
import { toast } from 'react-toastify';

import { CURRENT_PRODUCT } from '../constants';
import { connectUsAPI } from '../services/allAPI';

const emptyForm = () => ({
  first_name: '',
  last_name: '',
  company: '',
  email: '',
  message: '',
  project: [CURRENT_PRODUCT],
  recaptcha_token: '',
});

/**
 * Owns contact form state, validation feedback and submission.
 *
 * `onSuccess` runs only after the server confirms the submission.
 */
export default function useContactForm({ onSuccess } = {}) {
  const [formData, setFormData] = useState(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = useCallback((event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  }, []);

  const handleProjectChange = useCallback((product, checked) => {
    // This app's own product stays selected; it is what the form is about.
    if (product === CURRENT_PRODUCT) return;

    setFormData((previous) => ({
      ...previous,
      project: checked
        ? [...previous.project, product]
        : previous.project.filter((name) => name !== product),
    }));
  }, []);

  const setRecaptchaToken = useCallback((token) => {
    setFormData((previous) => ({ ...previous, recaptcha_token: token ?? '' }));
  }, []);

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();

      // Stop here rather than warning and submitting anyway: without a token
      // the server rejects the request, so sending it only produces a
      // confusing second error.
      if (!formData.recaptcha_token) {
        toast.warning('Captcha verification is required.');
        return;
      }

      setIsSubmitting(true);
      try {
        const response = await connectUsAPI(formData);
        toast.success(response.data?.message ?? 'Form submitted successfully');
        setFormData(emptyForm());
        onSuccess?.();
      } catch (error) {
        toast.error(error.message || 'The form could not be submitted. Please try again.');
      } finally {
        setIsSubmitting(false);
      }
    },
    [formData, onSuccess],
  );

  return {
    formData,
    isSubmitting,
    handleInputChange,
    handleProjectChange,
    setRecaptchaToken,
    handleSubmit,
  };
}
