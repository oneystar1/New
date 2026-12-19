import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import { ArtSheet } from './art/ArtSheet';
import { ErrorBoundary } from './ui/ErrorBoundary';
import { useGame } from './engine/store';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>{window.location.hash === '#art' ? <ArtSheet /> : <App />}</ErrorBoundary>
  </React.StrictMode>,
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      // A new build was deployed while this one is open: offer a reload instead of silently mixing versions.
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        if (!w || !navigator.serviceWorker.controller) return; // first install, nothing to update
        w.addEventListener('statechange', () => {
          if (w.state === 'activated') useGame.getState().toastAction('New version ready. Tap to reload.', '🆕', () => { useGame.getState().save(); location.reload(); });
        });
      });
      setInterval(() => void reg.update().catch(() => {}), 60 * 60 * 1000); // check hourly for long idle sessions
    }).catch(() => {});
  });
}
