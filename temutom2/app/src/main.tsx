import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/readex-pro/400.css';
import '@fontsource/readex-pro/500.css';
import '@fontsource/readex-pro/600.css';
import '@fontsource/readex-pro/700.css';
import './ui/styles.css';
import { App } from './App';
import { artReady } from './ui/scene/sprites';

// The pictures ship with the app, so this is a moment; menus draw some of them only once
void artReady.then(() => createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
));
