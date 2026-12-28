import { useEffect, useState } from 'react';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../config/apps';

/** Scale factor that fits the fixed 1920x1200 stage inside the current window. */
export function useStageScale(): number {
  const compute = () => Math.min(window.innerWidth / DESIGN_WIDTH, window.innerHeight / DESIGN_HEIGHT);
  const [scale, setScale] = useState(compute);
  useEffect(() => {
    const onResize = () => setScale(compute());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return scale;
}
