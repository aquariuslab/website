import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './space.css';
import { IndefiniteSpace } from './IndefiniteSpace';
import { settleWorkerGenerationInBrowser } from './plato/workerGeneration';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch(() => {
      // Offline cache degrades cleanly if SW is disabled in a private context
    });
  });
}

const rootEl = document.getElementById('root');
if (rootEl) {
  const start = () => {
    createRoot(rootEl).render(
      <StrictMode>
        <IndefiniteSpace />
      </StrictMode>
    );
  };
  // A worker of an earlier build gives up its cache before the page reads the crystal or the
  // optics kernel; with no worker, or this build's own, this resolves at once.
  void settleWorkerGenerationInBrowser().then(start, start);
}
