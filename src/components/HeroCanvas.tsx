import { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { CyberziLogo } from './Logo';

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  tone: 'cyan' | 'violet';
}

export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { reducedMotion, theme } = useApp();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const nodes: NodePoint[] = [];
    const nodeCount = 34;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width || 600;
      height = rect.height || 420;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (nodes.length === 0) {
        for (let i = 0; i < nodeCount; i += 1) {
          nodes.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.42,
            vy: (Math.random() - 0.5) * 0.42,
            r: 1.6 + Math.random() * 1.8,
            tone: i % 3 === 0 ? 'violet' : 'cyan',
          });
        }
      }
    };

    resize();
    window.addEventListener('resize', resize);

    let tick = 0;

    const render = () => {
      tick += 0.012;
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const baseRadius = Math.min(width, height) * 0.34;

      // Subtle concentric orbital rings
      const ringColor = theme === 'dark' ? 'rgba(53, 214, 242, 0.13)' : 'rgba(8, 145, 178, 0.16)';
      const ringColorViolet = theme === 'dark' ? 'rgba(137, 101, 255, 0.14)' : 'rgba(109, 40, 217, 0.14)';

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(reducedMotion ? 0 : tick * 0.35);
      ctx.beginPath();
      ctx.ellipse(0, 0, baseRadius * 1.18, baseRadius * 0.62, Math.PI / 8, 0, Math.PI * 2);
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.rotate(reducedMotion ? 0 : -tick * 0.55);
      ctx.beginPath();
      ctx.ellipse(0, 0, baseRadius * 0.95, baseRadius * 0.48, -Math.PI / 5, 0, Math.PI * 2);
      ctx.strokeStyle = ringColorViolet;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // Move and draw particle network
      for (let i = 0; i < nodes.length; i += 1) {
        const p = nodes[i];
        if (!reducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 12 || p.x > width - 12) p.vx *= -1;
          if (p.y < 12 || p.y > height - 12) p.vy *= -1;
        }

        for (let j = i + 1; j < nodes.length; j += 1) {
          const q = nodes[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 115) {
            const alpha = (1 - dist / 115) * (theme === 'dark' ? 0.24 : 0.18);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle =
              p.tone === 'violet' || q.tone === 'violet'
                ? `rgba(137, 101, 255, ${alpha})`
                : `rgba(53, 214, 242, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle =
          p.tone === 'violet'
            ? theme === 'dark'
              ? 'rgba(137, 101, 255, 0.85)'
              : 'rgba(109, 40, 217, 0.7)'
            : theme === 'dark'
            ? 'rgba(53, 214, 242, 0.85)'
            : 'rgba(8, 145, 178, 0.75)';
        ctx.fill();
      }

      if (!reducedMotion) {
        animId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion, theme]);

  return (
    <div className="relative h-[300px] w-full overflow-hidden rounded-3xl border border-[#D2DCEB] bg-[#EAF0FA] dark:border-[#23335E] dark:bg-[#0B1328] sm:h-[360px] lg:h-[420px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_35%_30%,rgba(53,214,242,0.16),transparent_55%),radial-gradient(circle_at_70%_70%,rgba(137,101,255,0.16),transparent_55%)]"
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      <div className="relative z-10 flex h-full flex-col items-center justify-center p-6 text-center pointer-events-none">
        <div className="rounded-3xl border border-[#35D6F2]/30 bg-[#080D1B]/80 p-5 backdrop-blur-md shadow-xl">
          <CyberziLogo size={54} showWordmark={false} />
        </div>
        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#35D6F2]/30 bg-[#080D1B]/75 px-3.5 py-1.5 text-xs font-mono text-[#35D6F2] backdrop-blur-sm">
          <span className="h-2 w-2 rounded-full bg-[#35D6F2] animate-pulse" />
          SOC TELEMETRY // DEFENSE READY
        </div>
      </div>
    </div>
  );
}
