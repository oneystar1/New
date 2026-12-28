import { useEffect, useRef } from 'react';
import type { AssistantPhase } from '../state/store';

interface Props {
  phase: AssistantPhase;
  width: number;
  height: number;
  /** Pause the animation loop when the drawer is closed. */
  running: boolean;
}

// Amplitude and speed per phase: lively while listening, slow while thinking.
const PHASE: Record<AssistantPhase, { amp: number; speed: number }> = {
  idle: { amp: 0.1, speed: 0.6 },
  listening: { amp: 0.85, speed: 1.9 },
  thinking: { amp: 0.28, speed: 0.9 },
  speaking: { amp: 0.6, speed: 1.4 },
};

/** Layered sine waveform in the current status colour (reads the --status CSS variable). */
export function Waveform({ phase, width, height, running }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !running) return;
    const dpr = 2;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let raf = 0;
    let amp = 0.05;
    let t = 0;
    let last = performance.now();
    let colour = '#38e8ff';
    let frame = 0;

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const target = PHASE[phaseRef.current];
      amp += (target.amp - amp) * Math.min(1, dt * 5);
      t += dt * target.speed;
      if (frame++ % 12 === 0) {
        colour = getComputedStyle(canvas).getPropertyValue('--status').trim() || colour;
      }

      ctx.clearRect(0, 0, width, height);
      const mid = height / 2;
      const layers = [
        { freq: 1.6, phase: 0, alpha: 1, lw: 2.2, gain: 1 },
        { freq: 2.7, phase: 1.7, alpha: 0.45, lw: 1.6, gain: 0.72 },
        { freq: 4.3, phase: 3.9, alpha: 0.22, lw: 1.2, gain: 0.5 },
      ];
      for (const layer of layers) {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 6) {
          const u = x / width;
          const envelope = Math.sin(Math.PI * u) ** 1.6; // taper to the edges
          const wobble =
            Math.sin(u * Math.PI * 2 * layer.freq + t * 3.1 + layer.phase) * 0.62 +
            Math.sin(u * Math.PI * 2 * layer.freq * 2.3 - t * 4.7 + layer.phase) * 0.38;
          const y = mid + wobble * envelope * amp * layer.gain * (height * 0.46);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = colour;
        ctx.globalAlpha = layer.alpha;
        ctx.lineWidth = layer.lw;
        ctx.shadowColor = colour;
        ctx.shadowBlur = layer.alpha === 1 ? 16 : 0;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [width, height, running]);

  return <canvas ref={canvasRef} style={{ width, height }} aria-hidden="true" />;
}
