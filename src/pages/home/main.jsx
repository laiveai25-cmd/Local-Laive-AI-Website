/* Entry point for the home page (src/pages/home/index.html). */
import { createRoot } from 'react-dom/client';
import '../../styles/index.css';
import { HomePage } from '../../home/HomePage.jsx';

createRoot(document.getElementById('root')).render(<HomePage />);
