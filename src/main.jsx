import { createRoot } from 'react-dom/client';
import Gate from './Auth.jsx';
import { applyAppearance, loadPrefs } from './prefs.js';
import './index.css';

applyAppearance(loadPrefs());

createRoot(document.getElementById('root')).render(<Gate />);
