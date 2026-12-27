/* Company-wide details used on every page: navigation, contact, booking, social.
   Edit wording and contact details here; the components only display them. */

/** Main navigation: [label, link]. Links point at section ids on the home page. */
export const NAV_LINKS = [
  ['Services', '#services'], ['Why Laive AI', '#why'], ['Numbers', '#numbers'],
  ['Process', '#process'], ['Partners', '#partners'], ['Contact', '#contact'],
];

export const CONTACT = {
  /** [as shown, as phones dial it from anywhere] */
  phones: [['07064397303', '+2347064397303'], ['09038770939', '+2349038770939']],
  mail: 'info@laiveai.com',
  addr: 'Unit F2, Akoya Residences by Haimbridge, Off Ahmed Gambo Saleh Crescent, Kado, Abuja',
  instagram: { url: 'https://www.instagram.com/laiveai/', handle: '@laiveai' },
};

/** The year the site speaks from: the footer line, the quote and the copyright. Change it here once
    a year (the copyright moves on by itself if this is forgotten). */
export const YEAR = 2027;

/** The brand line and its companion: footer, hero, page descriptions. */
export const TAGLINE = 'Growth as a Service';
export const TAGLINE_NOTE = `It's ${YEAR}: Digital Transformation is no longer optional`;

/** Who it is for, in one line: footer. */
export const PROMISE = 'Built for Leaders: Powered by AI, Driven by Data';

/** The round button in the bottom right corner, on every page. */
export const TO_TOP = 'Back to the top';

/** Cal.com booking (event type "discovery-session"). label: every booking button. */
export const BOOKING = {
  label: 'Book a demo',
  title: 'See your operation, AI-powered.',
  namespace: 'discovery-session',
  calLink: 'laive-ai-nzzql8/discovery-session',
  url: 'https://cal.com/laive-ai-nzzql8/discovery-session',
  brand: '#E8B317',
};

/** Brand image files, served from /public. ratio = width ÷ height. */
export const BRAND_ASSETS = {
  mark: { src: '/assets/brand/mark-gold.webp', ratio: 900 / 650 },
  wordmark: { src: '/assets/brand/wordmark-gold.webp', ratio: 1600 / 297 },
  hero: { src: '/assets/brand/mark-3d-hero.webp', srcSet: '/assets/brand/mark-3d-hero-small.webp 720w, /assets/brand/mark-3d-hero.webp 1240w' },
};
