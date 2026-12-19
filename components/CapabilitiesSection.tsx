'use client';

import { useEffect, useRef, useState } from 'react';
import { Eye, Layers, Radio, Shield } from 'lucide-react';

type FlightMode = 'cinema' | 'inspect' | 'sport';

const FLIGHT_MODES: Record<
  FlightMode,
  {
    label: string;
    summary: string;
    speed: string;
    latency: string;
    clearance: string;
    wind: string;
  }
> = {
  cinema: {
    label: 'Cinema',
    summary:
      'Predictive trajectory smoothing dampens lateral gusts so long focal-length tracking shots stay locked on the subject.',
    speed: '54 km/h',
    latency: '14 ms',
    clearance: '1.8 m',
    wind: '38 km/h',
  },
  inspect: {
    label: 'Inspect',
    summary:
      'Sub-centimeter station-keeping holds position beside steel towers, turbines, and bridge piers in low GPS corridors.',
    speed: '18 km/h',
    latency: '11 ms',
    clearance: '0.6 m',
    wind: '48 km/h',
  },
  sport: {
    label: 'Sport',
    summary:
      'Direct attitude authority with horizon-leveling disabled for rapid chase passes and dynamic FPV ridge descents.',
    speed: '112 km/h',
    latency: '7 ms',
    clearance: '3.2 m',
    wind: '52 km/h',
  },
};

export default function CapabilitiesSection() {
  const [mode, setMode] = useState<FlightMode>('cinema');
  const [spectrum, setSpectrum] = useState<'optical' | 'thermal'>('optical');
  const opticCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const currentMode = FLIGHT_MODES[mode];

  useEffect(() => {
    const canvas = opticCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 360;
    const h = 156;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, w, h);

    if (spectrum === 'optical') {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#13151B');
      grad.addColorStop(0.55, '#1B1E26');
      grad.addColorStop(1, '#0F1014');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Clean mountain ridge silhouette
      ctx.fillStyle = '#0D0E12';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, 108);
      ctx.lineTo(74, 72);
      ctx.lineTo(148, 94);
      ctx.lineTo(222, 58);
      ctx.lineTo(298, 86);
      ctx.lineTo(w, 66);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Subtle bridge truss structure silhouette
      ctx.strokeStyle = 'rgba(244,244,246,0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(20, 122);
      ctx.lineTo(w - 20, 122);
      ctx.moveTo(100, 122);
      ctx.lineTo(100, 74);
      ctx.moveTo(240, 122);
      ctx.lineTo(240, 70);
      ctx.quadraticCurveTo(170, 118, 100, 74);
      ctx.stroke();
    } else {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#0C0B12');
      bg.addColorStop(1, '#1A0E14');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Thermal contour blobs (signal orange & warm amber)
      const hot1 = ctx.createRadialGradient(210, 92, 6, 210, 92, 74);
      hot1.addColorStop(0, 'rgba(255, 198, 120, 0.92)');
      hot1.addColorStop(0.28, 'rgba(240, 68, 22, 0.72)');
      hot1.addColorStop(0.65, 'rgba(120, 26, 40, 0.35)');
      hot1.addColorStop(1, 'rgba(12, 11, 18, 0)');
      ctx.fillStyle = hot1;
      ctx.fillRect(0, 0, w, h);

      const hot2 = ctx.createRadialGradient(104, 112, 4, 104, 112, 48);
      hot2.addColorStop(0, 'rgba(255, 130, 56, 0.8)');
      hot2.addColorStop(0.45, 'rgba(180, 42, 24, 0.36)');
      hot2.addColorStop(1, 'rgba(12, 11, 18, 0)');
      ctx.fillStyle = hot2;
      ctx.fillRect(0, 0, w, h);

      // Subtle thermal ridge line
      ctx.strokeStyle = 'rgba(255, 120, 66, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 108);
      ctx.lineTo(74, 72);
      ctx.lineTo(148, 94);
      ctx.lineTo(222, 58);
      ctx.lineTo(298, 86);
      ctx.lineTo(w, 66);
      ctx.stroke();
    }

    // Precision optical crosshair reticle
    ctx.strokeStyle =
      spectrum === 'optical'
        ? 'rgba(244, 244, 246, 0.45)'
        : 'rgba(255, 210, 170, 0.75)';
    ctx.lineWidth = 1;
    const cx = w / 2;
    const cy = h / 2;
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy);
    ctx.lineTo(cx - 5, cy);
    ctx.moveTo(cx + 5, cy);
    ctx.lineTo(cx + 16, cy);
    ctx.moveTo(cx, cy - 16);
    ctx.lineTo(cx, cy - 5);
    ctx.moveTo(cx, cy + 5);
    ctx.lineTo(cx, cy + 16);
    ctx.stroke();

    // Corner framing ticks
    const pad = 12;
    const len = 10;
    ctx.beginPath();
    ctx.moveTo(pad, pad + len);
    ctx.lineTo(pad, pad);
    ctx.lineTo(pad + len, pad);
    ctx.moveTo(w - pad - len, pad);
    ctx.lineTo(w - pad, pad);
    ctx.lineTo(w - pad, pad + len);
    ctx.moveTo(pad, h - pad - len);
    ctx.lineTo(pad, h - pad);
    ctx.lineTo(pad + len, h - pad);
    ctx.moveTo(w - pad - len, h - pad);
    ctx.lineTo(w - pad, h - pad);
    ctx.lineTo(w - pad, h - pad - len);
    ctx.stroke();
  }, [spectrum]);

  return (
    <section
      id="features"
      className="relative w-full bg-[#0D0D10] border-b border-white/[0.08]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-20 lg:py-28">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 pb-8 border-b border-white/[0.08]">
          <div>
            <p className="text-[13px] font-medium text-[#9696A0] mb-3">
              Core Capabilities
            </p>
            <h2 className="font-display font-medium text-[#F4F4F6] text-[clamp(1.85rem,3.2vw,2.75rem)] leading-[1.1] tracking-[-0.02em] text-balance max-w-xl">
              Precision flight control built for demanding airspaces
            </h2>
          </div>
          <p className="text-[14px] leading-[1.6] text-[#9696A0] max-w-[38ch]">
            Every sensor, actuator, and ground-link radio runs on a single
            deterministic operating kernel with sub-15 ms obstacle response.
          </p>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 01 (Wide 2-column): Flight Dynamics & Interactive Mode Switcher */}
          <div className="lg:col-span-2 chamfer-tr-lg bg-[#141418] border border-white/[0.08] p-7 sm:p-9 flex flex-col justify-between gap-8">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
              <div className="max-w-lg">
                <div className="flex items-center gap-2.5 text-[12px] font-mono text-[#9696A0] mb-3">
                  <Shield className="w-3.5 h-3.5 text-[#F04416]" />
                  <span>01. Autonomous Obstacle Avoidance</span>
                </div>
                <h3 className="font-display text-[24px] font-medium text-[#F4F4F6] tracking-[-0.015em] mb-3">
                  Three calibrated flight profiles
                </h3>
                <p className="text-[14px] leading-[1.65] text-[#9696A0]">
                  {currentMode.summary}
                </p>
              </div>

              {/* Functional Mode Switcher */}
              <div
                className="inline-flex items-center bg-[#0D0D10] border border-white/[0.08] p-1 self-start shrink-0"
                role="tablist"
                aria-label="Flight Profile Selector"
              >
                {(Object.keys(FLIGHT_MODES) as FlightMode[]).map((key) => {
                  const active = key === mode;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setMode(key)}
                      className={`px-4 py-1.5 text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F04416] ${
                        active
                          ? 'bg-[#F04416] text-white'
                          : 'text-[#9696A0] hover:text-[#F4F4F6]'
                      }`}
                    >
                      {FLIGHT_MODES[key].label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Spec Metrics Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-white/[0.08]">
              <div>
                <div className="text-[12px] text-[#9696A0] mb-1">
                  Max Velocity
                </div>
                <div className="font-mono text-[22px] font-medium text-[#F4F4F6] tabular-nums">
                  {currentMode.speed}
                </div>
              </div>
              <div>
                <div className="text-[12px] text-[#9696A0] mb-1">
                  Avoidance Latency
                </div>
                <div className="font-mono text-[22px] font-medium text-[#F4F4F6] tabular-nums">
                  {currentMode.latency}
                </div>
              </div>
              <div>
                <div className="text-[12px] text-[#9696A0] mb-1">
                  Min Clearance
                </div>
                <div className="font-mono text-[22px] font-medium text-[#F4F4F6] tabular-nums">
                  {currentMode.clearance}
                </div>
              </div>
              <div>
                <div className="text-[12px] text-[#9696A0] mb-1">
                  Gust Tolerance
                </div>
                <div className="font-mono text-[22px] font-medium text-[#F4F4F6] tabular-nums">
                  {currentMode.wind}
                </div>
              </div>
            </div>
          </div>

          {/* Card 02 (1-column): Dual Optics & Thermal Switcher */}
          <div className="chamfer-tr bg-[#141418] border border-white/[0.08] p-7 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2 text-[12px] font-mono text-[#9696A0]">
                  <Eye className="w-3.5 h-3.5 text-[#F04416]" />
                  <span>02. Optics</span>
                </div>
                <div className="inline-flex border border-white/[0.08] bg-[#0D0D10] p-0.5">
                  <button
                    type="button"
                    onClick={() => setSpectrum('optical')}
                    className={`px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                      spectrum === 'optical'
                        ? 'bg-white/12 text-[#F4F4F6]'
                        : 'text-[#9696A0] hover:text-[#F4F4F6]'
                    }`}
                  >
                    Optical
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpectrum('thermal')}
                    className={`px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                      spectrum === 'thermal'
                        ? 'bg-[#F04416] text-white'
                        : 'text-[#9696A0] hover:text-[#F4F4F6]'
                    }`}
                  >
                    Thermal
                  </button>
                </div>
              </div>
              <h3 className="font-display text-[20px] font-medium text-[#F4F4F6] tracking-[-0.01em] mb-2">
                Dual 8K & radiometric IR
              </h3>
              <p className="text-[13px] leading-[1.6] text-[#9696A0]">
                Switch seamlessly between full-frame cinema RAW and calibrated
                thermal imaging inside one stabilized yoke.
              </p>
            </div>

            <div className="relative overflow-hidden border border-white/[0.08]">
              <canvas
                ref={opticCanvasRef}
                className="w-full h-[144px] block"
                aria-label={`${spectrum === 'optical' ? 'Optical 8K' : 'Thermal IR'} sensor feed simulation`}
              />
              <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-mono tabular-nums text-[#F4F4F6]/90">
                <span>{spectrum === 'optical' ? '8K 60p RAW' : '640×512 IR'}</span>
                <span>
                  {spectrum === 'optical' ? 'f/2.8 · ISO 400' : 'Peak 68.4°C'}
                </span>
              </div>
            </div>
          </div>

          {/* Card 03 (1-column): Terrain Lock */}
          <div className="bg-[#141418] border border-white/[0.08] p-7 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-[12px] font-mono text-[#9696A0] mb-3">
                <Layers className="w-3.5 h-3.5 text-[#F04416]" />
                <span>03. Terrain Lock</span>
              </div>
              <h3 className="font-display text-[20px] font-medium text-[#F4F4F6] tracking-[-0.01em] mb-2">
                Constant ground clearance
              </h3>
              <p className="text-[13px] leading-[1.6] text-[#9696A0]">
                Downward millimeter-wave radar holds exact elevation above steep
                slopes, viaducts, and canopy lines without manual pitch input.
              </p>
            </div>

            <div className="flex items-end gap-1.5 h-16 pt-2" aria-hidden="true">
              {[28, 36, 48, 56, 44, 62, 74, 66, 52, 68, 82, 72].map((pct, i) => (
                <div
                  key={i}
                  className="flex-1 bg-white/[0.08] relative"
                  style={{ height: `${pct}%` }}
                >
                  <span
                    className={`absolute top-0 left-0 right-0 h-[2px] ${
                      i === 6 || i === 10 ? 'bg-[#F04416]' : 'bg-white/45'
                    }`}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Card 04 (Wide 2-column): Encrypted Multi-Unit Fleet Sync */}
          <div className="lg:col-span-2 bg-[#141418] border border-white/[0.08] p-7 sm:p-9 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-8">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-[12px] font-mono text-[#9696A0] mb-3">
                <Radio className="w-3.5 h-3.5 text-[#F04416]" />
                <span>04. Fleet Mission Sync</span>
              </div>
              <h3 className="font-display text-[22px] font-medium text-[#F4F4F6] tracking-[-0.015em] mb-3">
                Coordinate up to six aircraft from one console
              </h3>
              <p className="text-[14px] leading-[1.65] text-[#9696A0]">
                Share flight corridors, battery handoff schedules, and live
                photogrammetry meshes over an AES-256 encrypted dual-band link
                with automatic mesh relay when a valley blocks direct line of
                sight.
              </p>
            </div>

            <div className="flex flex-col gap-2 text-[13px] font-mono tabular-nums text-[#F4F4F6] shrink-0 sm:text-right">
              <div>
                <span className="text-[#9696A0]">Link range </span>
                <span>18.4 km</span>
              </div>
              <div>
                <span className="text-[#9696A0]">Encryption </span>
                <span>AES-256</span>
              </div>
              <div>
                <span className="text-[#9696A0]">Max fleet </span>
                <span>6 airframes</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
