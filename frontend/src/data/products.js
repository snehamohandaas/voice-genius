/**
 * Products offered alongside this one, listed on the contact form so a visitor
 * can register interest in more than one.
 *
 * Kept as data rather than markup so the list can be edited, replaced, or
 * emptied without touching component code. A deployment that is not part of
 * this product family can reduce this to a single entry for CURRENT_PRODUCT.
 */
const products = [
  { name: 'Handwriting Recognition', url: 'https://ocr.pfactorial.ai/' },
  { name: 'Q & A Flash Cards', url: 'https://qanda.pfactorial.ai/' },
  { name: 'Fake News', url: 'https://fakenews.pfactorial.ai/' },
  { name: 'Sentiment Classifier', url: 'https://sentiment.pfactorial.ai/' },
  { name: 'ScribblePix', url: 'https://diffusion.pfactorial.ai/' },
  { name: 'Article Generator', url: 'https://articlegen.pfactorial.ai/' },
  { name: 'General ChatBot', url: 'https://chat.pfactorial.ai/' },
  { name: 'Self Learning Cars', url: 'https://selfdrive.pfactorial.ai/' },
  { name: 'Vin Decoder', url: 'https://vindecode.pfactorial.ai/' },
  { name: 'Smart Transportation', url: 'https://alpr.pfactorial.ai/' },
  { name: 'Resume Parser', url: 'https://cvparser.pfactorial.ai/' },
  { name: 'Voice Genius', url: 'https://voicegenius.pfactorial.ai/' },
  { name: 'Text Summarizer', url: 'https://textsummarize.pfactorial.ai/' },
  { name: 'CuisineWhiz', url: 'https://cuisine.pfactorial.ai/' },
  { name: 'Chef Scan', url: 'https://chef.pfactorial.ai/' },
  { name: 'Grammar Correction', url: 'https://grammar.pfactorial.ai/' },
  { name: 'Outliverse', url: 'https://outliverse.pfactorial.ai/' },
  { name: 'E-commerce Review Master', url: 'https://reviews.pfactorial.ai/' },
];

export default products;
