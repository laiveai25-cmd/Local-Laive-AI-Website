/* The list of pages on laiveai.com. build.mjs builds each one and writes them
   into sitemap.xml. Adding a page: see docs/ARCHITECTURE.md → "Adding a page". */

export const SITE_URL = 'https://laiveai.com';

/** name: bundle name · url: public path · dir: folder holding index.html + main.jsx */
export const PAGES = [
  { name: 'home', url: '/', dir: 'src/pages/home' },
];
