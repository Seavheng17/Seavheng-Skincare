import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/gilda-display/400.css';
import '@fontsource-variable/manrope/wght.css';
import '@fontsource-variable/kantumruy-pro/wght.css';
import './styles/index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
