/**
 * Preload bridge: the only surface the renderer gets from Electron.
 * Mirrors the `OneyBridge` type in src/services/platform.ts.
 */
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('oney', {
  isElectron: true,
  platform: process.platform,
  arch: process.arch,
  getMode: () => ipcRenderer.invoke('oney:get-mode'),
  toggleKiosk: () => ipcRenderer.invoke('oney:toggle-kiosk'),
  quit: () => ipcRenderer.invoke('oney:quit'),
  getDrm: () => ipcRenderer.invoke('oney:get-drm'),
  onDrm: (cb: (drm: unknown) => void) => {
    const fn = (_e: unknown, drm: unknown) => cb(drm);
    ipcRenderer.on('oney:drm', fn);
    return () => ipcRenderer.removeListener('oney:drm', fn);
  },
  botWebhook: (req: unknown) => ipcRenderer.invoke('oney:bot-webhook', req),
  onMode: (cb: (mode: { kiosk: boolean }) => void) => {
    const fn = (_e: unknown, mode: { kiosk: boolean }) => cb(mode);
    ipcRenderer.on('oney:mode', fn);
    return () => ipcRenderer.removeListener('oney:mode', fn);
  },
  onShortcut: (cb: (name: string) => void) => {
    const fn = (_e: unknown, name: string) => cb(name);
    ipcRenderer.on('oney:shortcut', fn);
    return () => ipcRenderer.removeListener('oney:shortcut', fn);
  },
});
