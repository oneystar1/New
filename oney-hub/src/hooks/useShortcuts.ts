import { useEffect } from 'react';
import { platform } from '../services/platform';
import { useHub } from '../state/store';

function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
}

/**
 * Desktop keyboard shortcuts.
 *   Space              open / close the bot drawer (when not typing)
 *   Ctrl/Cmd+Space     same, but works even while an embedded app has focus (Electron)
 *   Esc                close drawer -> close settings -> go Home
 *   F11 / Ctrl+Shift+F toggle kiosk fullscreen vs preview window
 */
export function useShortcuts(): void {
  const hub = useHub();

  useEffect(() => {
    const toggleBot = () => (hub.assistant.open ? hub.closeAssistant() : hub.openAssistant('key'));

    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (hub.dimmed) {
        hub.setDimmed(false);
        e.preventDefault();
        return;
      }
      if (e.code === 'Space' && !isTyping(e.target) && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        if (!hub.settingsOpen) toggleBot();
      } else if (e.key === 'Escape') {
        if (hub.assistant.open) hub.closeAssistant();
        else if (hub.settingsOpen) hub.setSettingsOpen(false);
        else hub.openView('home');
      } else if (!platform.isElectron && (e.key === 'F11' || ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'f'))) {
        // In Electron the main process owns this shortcut.
        e.preventDefault();
        hub.toggleKiosk();
      }
    };

    window.addEventListener('keydown', onKey);
    const off = platform.onShortcut((name) => {
      if (name === 'toggle-bot') toggleBot();
      if (name === 'home') hub.openView('home');
    });
    return () => {
      window.removeEventListener('keydown', onKey);
      off();
    };
  }, [hub]);
}
