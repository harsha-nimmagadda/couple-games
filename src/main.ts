import './style.css';
import { hasSavedCouple, needsAgeGate, renderAgeGate, renderSetupScreen } from './couple';
import { codeFromHash } from './net';
import { App } from './shell/app';

const root = document.getElementById('ui')!;
const app = new App(root);

/** Invite links look like .../#join=ABC123 (online room). */
function handleHash(): void {
  if (needsAgeGate()) return;
  const code = codeFromHash(location.hash);
  if (!code) return;
  history.replaceState(null, '', location.pathname + location.search);
  void app.joinOnline(code);
}

function startApp(): void {
  app.home();
  handleHash();
}

if (needsAgeGate()) {
  renderAgeGate(root, () => {
    if (!hasSavedCouple()) {
      renderSetupScreen(root, { firstVisit: true, onDone: startApp });
    } else {
      startApp();
    }
  });
} else {
  startApp();
}

window.addEventListener('hashchange', handleHash);

// Fade out the boot splash once the first screen is in place. rAF does not run in background tabs, so a timer backs it up.
const hideBoot = () => {
  const boot = document.getElementById('boot');
  if (!boot || boot.classList.contains('done')) return;
  boot.classList.add('done');
  setTimeout(() => boot.remove(), 400);
};
requestAnimationFrame(hideBoot);
setTimeout(hideBoot, 300);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    /* offline support is optional */
  });
}
