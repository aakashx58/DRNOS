'use client';

import { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation } from 'lucide-react';

interface Waypoint {
  id: string;
  name: string;
  speed: string;
  altitude: string;
  eta: string;
  curve: {
    startX: number;
    startY: number;
    c1X: number;
    c1Y: number;
    c2X: number;
    c2Y: number;
    endX: number;
    endY: number;
  };
}

const WAYPOINTS: Waypoint[] = [
  {
    id: 'neon-bridge',
    name: 'Neon Bridge',
    speed: '10 km/h',
    altitude: '118 m',
    eta: '01:42',
    curve: {
      startX: 0.24,
      startY: 0.88,
      c1X: 0.72,
      c1Y: 0.68,
      c2X: 0.34,
      c2Y: 0.36,
      endX: 0.72,
      endY: 0.26,
    },
  },
  {
    id: 'north-ridge',
    name: 'North Ridge',
    speed: '34 km/h',
    altitude: '240 m',
    eta: '03:18',
    curve: {
      startX: 0.18,
      startY: 0.82,
      c1X: 0.3,
      c1Y: 0.42,
      c2X: 0.68,
      c2Y: 0.56,
      endX: 0.76,
      endY: 0.22,
    },
  },
  {
    id: 'pier-04',
    name: 'Pier 04',
    speed: '22 km/h',
    altitude: '64 m',
    eta: '00:54',
    curve: {
      startX: 0.76,
      startY: 0.86,
      c1X: 0.28,
      c1Y: 0.72,
      c2X: 0.54,
      c2Y: 0.38,
      endX: 0.3,
      endY: 0.28,
    },
  },
];

function evalCubic(
  t: number,
  p0: number,
  p1: number,
  p2: number,
  p3: number,
): number {
  const u = 1 - t;
  return (
    u * u * u * p0 +
    3 * u * u * t * p1 +
    3 * u * t * t * p2 +
    t * t * t * p3
  );
}

export default function MobileFlightPreview() {
  const [activeIndex, setActiveIndex] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const active = WAYPOINTS[activeIndex];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 220;
    const h = 196;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let rafId = 0;
    let progress = 0.52;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!reducedMotion) {
        progress += dt * 0.085;
        if (progress > 0.92) progress = 0.12;
      }

      ctx.clearRect(0, 0, w, h);

      // Base dark terrain backdrop
      ctx.fillStyle = '#101114';
      ctx.fillRect(0, 0, w, h);

      // Topographic contour polygons / road blocks
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 26 + i * 32);
        ctx.bezierCurveTo(
          w * 0.35,
          10 + i * 34 + (activeIndex * 9),
          w * 0.65,
          44 + i * 28 - (activeIndex * 7),
          w,
          18 + i * 32,
        );
        ctx.stroke();
      }

      // Subtle urban grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 0.75;
      for (let x = 28; x < w; x += 38) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x - 14, h);
        ctx.stroke();
      }

      const c = active.curve;
      const sx = c.startX * w;
      const sy = c.startY * h;
      const c1x = c.c1X * w;
      const c1y = c.c1Y * h;
      const c2x = c.c2X * w;
      const c2y = c.c2Y * h;
      const ex = c.endX * w;
      const ey = c.endY * h;

      // Subtle dim upcoming route
      ctx.strokeStyle = 'rgba(240, 68, 22, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(c1x, c1y, c2x, c2y, ex, ey);
      ctx.stroke();

      // Active glowing flight path segment
      ctx.save();
      ctx.strokeStyle = '#F04416';
      ctx.lineWidth = 2.4;
      ctx.shadowColor = 'rgba(240, 68, 22, 0.75)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      const steps = 36;
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * progress;
        const px = evalCubic(t, sx, c1x, c2x, ex);
        const py = evalCubic(t, sy, c1y, c2y, ey);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      // Destination pin halo
      ctx.fillStyle = 'rgba(240, 68, 22, 0.18)';
      ctx.beginPath();
      ctx.arc(ex, ey, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F4F4F6';
      ctx.beginPath();
      ctx.arc(ex, ey, 4, 0, Math.PI * 2);
      ctx.fill();

      // Current aircraft position marker
      const mx = evalCubic(progress, sx, c1x, c2x, ex);
      const my = evalCubic(progress, sy, c1y, c2y, ey);
      ctx.fillStyle = 'rgba(240, 68, 22, 0.22)';
      ctx.beginPath();
      ctx.arc(mx, my, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#18181D';
      ctx.strokeStyle = '#F4F4F6';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(mx, my, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F04416';
      ctx.beginPath();
      ctx.arc(mx, my, 2.3, 0, Math.PI * 2);
      ctx.fill();

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [active, activeIndex]);

  return (
    <div className="relative chamfer-tr bg-[#141418]/92 border border-white/[0.08] pt-6 px-6 pb-0 overflow-hidden">
      {/* Subtle architectural corner tick */}
      <span
        className="absolute top-0 left-10 w-8 h-[2px] bg-[#F4F4F6]/80"
        aria-hidden="true"
      />

      <div className="flex items-start justify-between gap-4 mb-2">
        <h2 className="text-[18px] font-display font-medium text-[#F4F4F6] tracking-[-0.01em]">
          Mobile Application
        </h2>
        <div className="flex items-center gap-1" role="tablist" aria-label="Mission Waypoints">
          {WAYPOINTS.map((wp, idx) => (
            <button
              key={wp.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              onClick={() => setActiveIndex(idx)}
              className={`w-6 h-6 flex items-center justify-center text-[11px] font-mono tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F04416] ${
                idx === activeIndex
                  ? 'bg-[#F04416] text-white'
                  : 'bg-white/[0.06] text-[#9696A0] hover:text-[#F4F4F6] hover:bg-white/[0.12]'
              }`}
              title={`Switch to ${wp.name}`}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      </div>

      <p className="text-[13px] leading-[1.55] text-[#9696A0] mb-5 max-w-[27ch]">
        Track distance, terrain contours, and telemetry — live from your phone,
        synced directly with your airframe.
      </p>

      {/* Dark Smartphone Frame peeking from bottom */}
      <div className="relative mx-auto w-full max-w-[228px] rounded-t-[28px] border-t-[4px] border-x-[4px] border-[#2C2C33] bg-[#0B0B0E] pt-2.5 px-2 pb-0">
        {/* Dynamic island pill */}
        <div
          className="mx-auto mb-2 w-16 h-[16px] rounded-full bg-[#050507] border border-white/[0.06]"
          aria-hidden="true"
        />

        {/* Map viewport */}
        <div className="relative rounded-t-[16px] overflow-hidden border-t border-x border-white/[0.06] h-[176px]">
          <canvas
            ref={canvasRef}
            className="w-full h-full block"
            aria-label={`Interactive flight route map toward ${active.name}`}
          />

          {/* Top waypoint readout inside screen */}
          <div className="absolute top-2.5 left-2.5 right-2.5 bg-[#16161C]/92 border border-white/[0.08] px-2.5 py-2 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] text-[#9696A0] leading-none mb-1">
                Next Waypoint
              </div>
              <div className="text-[13px] font-medium text-[#F4F4F6] truncate leading-tight">
                {active.name}
              </div>
            </div>
            <div className="w-7 h-7 bg-[#24242B] flex items-center justify-center shrink-0">
              <MapPin className="w-3.5 h-3.5 text-[#F4F4F6]" />
            </div>
          </div>

          {/* Bottom live speed / altitude strip */}
          <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-mono tabular-nums text-[#F4F4F6]">
            <span className="inline-flex items-center gap-1 bg-[#121216]/90 px-2 py-0.5">
              <Navigation className="w-3 h-3 text-[#F04416]" />
              {active.speed}
            </span>
            <span className="text-[#9696A0] bg-[#121216]/90 px-2 py-0.5">
              {active.altitude} · {active.eta}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
