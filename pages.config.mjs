/* The list of pages on laiveai.com. build.mjs builds each one, writes its <head> and puts it in
   sitemap.xml. Adding a page, a case study or an article: docs/ARCHITECTURE.md → "Adding a page". */

export const SITE_URL = 'https://laiveai.com';

/** url: public path, starting and ending with /   page: the file that draws it (exports `Page`)
    title, description: the browser tab and Google   share: the text on social previews (default: description)
    props: anything the page needs, so one file can draw many pages, e.g. { slug: 'flybird' } */
export const PAGES = [
  {
    url: '/',
    page: 'src/pages/home.jsx',
    title: 'Laive AI — More revenue. Less time. Fewer errors.',
    description: 'Laive AI is an AI-native IT advisory and implementation firm. Bespoke AI agents and automations that plug into your real operations — Growth as a Service.',
    share: 'Bespoke AI agents and automations that plug into your real operations — Growth as a Service.',
  },
];
