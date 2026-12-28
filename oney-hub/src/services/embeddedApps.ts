/** Lets the dock drive whichever embedded app is on screen (back / reload). */
import type { EmbeddedAppId } from '../config/apps';

export interface EmbeddedAppControls {
  /** Returns false when there is no history to go back to. */
  back(): boolean;
  reload(): void;
}

const controls = new Map<EmbeddedAppId, EmbeddedAppControls>();

export const embeddedApps = {
  register(id: EmbeddedAppId, c: EmbeddedAppControls): () => void {
    controls.set(id, c);
    return () => {
      if (controls.get(id) === c) controls.delete(id);
    };
  },
  get(id: EmbeddedAppId): EmbeddedAppControls | undefined {
    return controls.get(id);
  },
};
