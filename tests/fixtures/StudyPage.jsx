import { PageShell } from '../../src/layout/PageShell.jsx';

export const Page = ({ title, slug }) => <PageShell><section className="sec"><h1>{title}</h1><p>{slug}</p></section></PageShell>;
