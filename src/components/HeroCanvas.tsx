import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

interface NodePoint {
  angle: number;
  lat: number;
  speed: number;
  size: number;
  color: 'cyan' | 'violet';
}

export const HeroCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { lang, theme, reducedMotion } = useApp();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const nodes: NodePoint[] = Array.from({ length: 34 }, (_, idx) => ({
      angle: (idx / 34) * Math.PI * 2,
      lat: ((idx % 7) - 3) * 0.36,
      speed: 0.0022 + (idx % 5) * 0.0005,
      size: idx % 4 === 0 ? 2.8 : 1.9,
      color: idx % 3 === 0 ? 'violet' : 'cyan',
    }));

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let tick = 0;
    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      const isRtl = lang !== 'en';
      const cx = w > 900 ? (isRtl ? w * 0.28 : w * 0.72) : w * 0.5;
      const cy = h * 0.5;
      const radius = Math.min(w, h) * (w > 900 ? 0.36 : 0.34);

      const isLight = theme === 'light';
      const cyan = isLight ? '8, 145, 178' : '53, 214, 242';
      const violet = isLight ? '109, 74, 255' : '137, 101, 255';

      // Subtle radial aura
      const grad = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius * 1.35);
      grad.addColorStop(0, `rgba(${cyan}, ${isLight ? 0.12 : 0.14})`);
      grad.addColorStop(0.55, `rgba(${violet}, ${isLight ? 0.07 : 0.08})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle wireframe globe rings
      ctx.strokeStyle = `rgba(${cyan}, ${isLight ? 0.15 : 0.16})`;
      ctx.lineWidth = 1;
      for (const scale of [0.62, 0.85, 1.0]) {
        ctx.beginPath();
        ctx.arc(cx, cy, radius * scale, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Project rotating 3D points on sphere
      const projected = nodes.map((n) => {
        const a = n.angle + (reducedMotion ? 0.4 : tick * n.speed * 1.4);
        const x3d = Math.cos(n.lat) * Math.cos(a);
        const y3d = Math.sin(n.lat);
        const z3d = Math.cos(n.lat) * Math.sin(a);
        return {
          x: cx + x3d * radius,
          y: cy + y3d * radius * 0.88,
          z: z3d,
          size: n.size,
          color: n.color,
        };
      });

      // Connections
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const a = projected[i];
          const b = projected[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < radius * 0.62 && a.z > -0.35 && b.z > -0.35) {
            const alpha = (1 - dist / (radius * 0.62)) * (isLight ? 0.28 : 0.3);
            ctx.strokeStyle =
              a.color === 'violet' && b.color === 'violet'
                ? `rgba(${violet}, ${alpha})`
                : `rgba(${cyan}, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Nodes + Moving Signal Pulses along active links
      const frontNodes = projected.filter((p) => p.z > -0.2);
      if (!reducedMotion && frontNodes.length >= 6) {
        for (let s = 0; s < 5; s++) {
          const a = frontNodes[(s * 3) % frontNodes.length];
          const b = frontNodes[(s * 3 + 5) % frontNodes.length];
          const progress = ((tick * (0.012 + s * 0.0025) + s * 0.21) % 1);
          const sx = a.x + (b.x - a.x) * progress;
          const sy = a.y + (b.y - a.y) * progress;
          ctx.fillStyle = s % 2 === 0 ? `rgba(${cyan}, 0.95)` : `rgba(${violet}, 0.95)`;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (const p of projected) {
        if (p.z < -0.55) continue;
        const depthAlpha = Math.max(0.2, (p.z + 1) / 2);
        const rgb = p.color === 'violet' ? violet : cyan;
        ctx.fillStyle = `rgba(${rgb}, ${depthAlpha * (isLight ? 0.85 : 0.92)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.75 + depthAlpha * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }

      // Central restrained shield outline
      const shieldR = radius * 0.24;
      ctx.strokeStyle = `rgba(${cyan}, ${isLight ? 0.5 : 0.55})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy - shieldR);
      ctx.lineTo(cx + shieldR * 0.82, cy - shieldR * 0.55);
      ctx.lineTo(cx + shieldR * 0.82, cy + shieldR * 0.12);
      ctx.quadraticCurveTo(cx + shieldR * 0.82, cy + shieldR * 0.72, cx, cy + shieldR);
      ctx.quadraticCurveTo(cx - shieldR * 0.82, cy + shieldR * 0.72, cx - shieldR * 0.82, cy + shieldR * 0.12);
      ctx.lineTo(cx - shieldR * 0.82, cy - shieldR * 0.55);
      ctx.closePath();
      ctx.stroke();

      if (!reducedMotion) {
        tick += 1;
        animId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [lang, theme, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
};
