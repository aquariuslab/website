import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './space.css';
import { IndefiniteSpace } from './IndefiniteSpace';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch(() => {
      // Offline cache degrades cleanly if SW is disabled in a private context
    });
  });
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <IndefiniteSpace />
    </StrictMode>
  );
}
