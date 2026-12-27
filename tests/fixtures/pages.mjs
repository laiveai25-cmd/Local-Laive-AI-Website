/* A pretend site with a case study and an article, used only by the tests to prove that adding
   pages works: two addresses drawn by one page file, each with its own words. */
import { PAGES as REAL, SITE_URL } from '../../pages.config.mjs';

export { SITE_URL };
const study = (slug, title) => ({ url: `/case-studies/${slug}/`, page: 'tests/fixtures/StudyPage.jsx', title, description: `About "${slug}" & more`, props: { title, slug } });
export const PAGES = [...REAL, study('one', 'First study'), study('two', 'Second study')];
