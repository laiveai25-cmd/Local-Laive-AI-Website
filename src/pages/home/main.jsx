/* Runs in the browser: takes over the ready-made HTML of the home page. */
import { hydrateRoot } from 'react-dom/client';
import { Page } from './Page.jsx';

hydrateRoot(document.getElementById('root'), <Page />);
