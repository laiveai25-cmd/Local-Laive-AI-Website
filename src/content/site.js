/* Company-wide details used on every page: navigation, contact, booking, social.
   Edit wording and contact details here; the components only display them. */

/** Main navigation: [label, link]. Links point at section ids on the home page. */
export const NAV_LINKS = [
  ['Products', '#products'], ['Why Laive', '#why'], ['Numbers', '#numbers'],
  ['Process', '#process'], ['Partners', '#partners'], ['Contact', '#contact'],
];

export const CONTACT = {
  phone: '07064397303',
  mail: 'info@laiveai.com',
  addr: 'Abuja, Nigeria',
  footerAddress: 'F2 Akoya Residences, Kado, Abuja, Nigeria',
  instagram: { url: 'https://www.instagram.com/laiveai/', handle: '@laiveai' },
};

/** Cal.com booking (event type "discovery-session"). */
export const BOOKING = {
  namespace: 'discovery-session',
  calLink: 'laive-ai-nzzql8/discovery-session',
  url: 'https://cal.com/laive-ai-nzzql8/discovery-session',
  brand: '#E8B317',
};

/** Brand image files, served from /public. */
export const BRAND_ASSETS = {
  mark: '/assets/brand/mark-gold.png',
  wordmark: '/assets/brand/wordmark-gold.png',
  heroMark: '/assets/brand/mark-3d-hero.png',
};
