'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUp, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

function HalftoneWordmark() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    interface Dot {
      x: number;
      y: number;
      baseR: number;
      isAccent: boolean;
    }

    let dots: Dot[] = [];
    let cssWidth = 0;
    let cssHeight = 0;
    let lastObservedWidth = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let rafId = 0;
    let resizeRafId = 0;

    const buildDots = () => {
      const rect = wrap.getBoundingClientRect();
      const nextWidth = Math.max(320, Math.floor(rect.width));
      if (nextWidth === lastObservedWidth && dots.length > 0) return;
      lastObservedWidth = nextWidth;
      cssWidth = nextWidth;
      // Proportionally tall so giant lowercase letterforms match the editorial scale
      cssHeight = Math.round(Math.min(340, Math.max(115, cssWidth * 0.24)));

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(cssWidth * dpr);
      canvas.height = Math.floor(cssHeight * dpr);
      canvas.style.height = `${cssHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Offscreen rasterization of the wordmark for crisp halftone alpha sampling
      const off = document.createElement('canvas');
      off.width = cssWidth;
      off.height = cssHeight;
      const octx = off.getContext('2d');
      if (!octx) return;

      octx.clearRect(0, 0, cssWidth, cssHeight);
      octx.fillStyle = '#FFFFFF';
      octx.textAlign = 'center';
      octx.textBaseline = 'alphabetic';

      // Match wide geometric bold display face
      const word = 'drn·os';
      let fontSize = cssHeight * 1.18;
      octx.font = `700 ${fontSize}px "Outfit", system-ui, -apple-system, sans-serif`;
      const measured = octx.measureText(word).width;
      const targetWidth = cssWidth * 0.96;
      if (measured > 0) {
        fontSize = fontSize * (targetWidth / measured);
      }
      fontSize = Math.min(fontSize, cssHeight * 1.24);
      octx.font = `700 ${fontSize}px "Outfit", system-ui, -apple-system, sans-serif`;

      // Sit baseline slightly below bottom so descenders/bottom curves crop cleanly
      const baselineY = cssHeight * 0.94;
      octx.fillText(word, cssWidth / 2, baselineY);

      const img = octx.getImageData(0, 0, cssWidth, cssHeight);
      const data = img.data;

      // Grid spacing scales smoothly with viewport
      const spacing = Math.max(5.2, Math.min(9.6, cssWidth / 150));
      const maxR = spacing * 0.43;

      const nextDots: Dot[] = [];
      // Locate approximate center of the middle interpunct '·' so it picks up signal orange
      const midXMin = cssWidth * 0.46;
      const midXMax = cssWidth * 0.56;
      const midYMin = cssHeight * 0.36;
      const midYMax = cssHeight * 0.68;

      for (let y = spacing / 2; y < cssHeight; y += spacing) {
        for (let x = spacing / 2; x < cssWidth; x += spacing) {
          const sx = Math.min(cssWidth - 1, Math.floor(x));
          const sy = Math.min(cssHeight - 1, Math.floor(y));
          // 3x3 average alpha for smooth edge halftone gradation
          let alphaSum = 0;
          let count = 0;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const px = Math.min(cssWidth - 1, Math.max(0, sx + dx));
              const py = Math.min(cssHeight - 1, Math.max(0, sy + dy));
              alphaSum += data[(py * cssWidth + px) * 4 + 3];
              count++;
            }
          }
          const norm = alphaSum / (count * 255);
          if (norm > 0.14) {
            // Subtle vertical dot density modulation matching printed halftone texture
            const verticalBias = 0.86 + (y / cssHeight) * 0.16;
            const r = Math.min(maxR, maxR * Math.pow(norm, 0.58) * verticalBias);
            const isAccent =
              x > midXMin && x < midXMax && y > midYMin && y < midYMax;
            nextDots.push({ x, y, baseR: r, isAccent });
          }
        }
      }

      dots = nextDots;
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, cssWidth, cssHeight);
      const radiusSq = 120 * 120;

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        let r = d.baseR;
        let fill = d.isAccent ? '#F04416' : '#ECECE4';

        if (!reducedMotion && pointerX > -1000) {
          const dx = d.x - pointerX;
          const dy = d.y - pointerY;
          const distSq = dx * dx + dy * dy;
          if (distSq < radiusSq) {
            const t = 1 - Math.sqrt(distSq) / 120;
            r = d.baseR * (1 + t * 0.22);
            if (t > 0.42 && !d.isAccent) {
              fill = '#F04416';
            }
          }
        }

        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const scheduleDraw = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        draw();
      });
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      scheduleDraw();
    };

    const onPointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
      scheduleDraw();
    };

    // Wait for Outfit font load so dot sampling captures exact final letterforms
    let cancelled = false;
    const init = () => {
      if (cancelled) return;
      buildDots();
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(init);
    } else {
      init();
    }

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextWidth = Math.max(320, Math.floor(entry.contentRect.width));
      if (nextWidth === lastObservedWidth) return;
      if (resizeRafId) cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(() => {
        resizeRafId = 0;
        if (!cancelled) buildDots();
      });
    });
    resizeObserver.observe(wrap);

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave);

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (resizeRafId) cancelAnimationFrame(resizeRafId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <div ref={wrapRef} className="w-full overflow-hidden leading-none pt-14 sm:pt-20">
      <canvas
        ref={canvasRef}
        className="w-full block cursor-crosshair"
        aria-label="DRN OS"
      />
    </div>
  );
}

export default function Footer() {
  const [legalDoc, setLegalDoc] = useState<'privacy' | 'terms' | null>(null);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full bg-[#09090B] text-[#F4F4F6] overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 pt-16 sm:pt-20">
        {/* 4-Column Monospaced Directory Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-10 pb-12 font-mono text-[12px] tracking-[0.06em] uppercase">
          {/* Column 1: Brand & Location */}
          <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
            <a
              href="#top"
              className="text-[#F4F4F6] font-medium hover:text-[#F04416] transition-colors w-fit"
            >
              DRN · OS
            </a>
            <p className="text-[#92929E] tabular-nums">
              ©2026 · ZURICH / MUNICH
            </p>
          </div>

          {/* Column 2: Platform Links */}
          <div className="flex flex-col gap-2.5">
            <span className="text-[#8C8C98] mb-0.5">Platform</span>
            <a
              href="#features"
              className="text-[#E6E6EA] hover:text-[#F04416] transition-colors w-fit"
            >
              Features
            </a>
            <a
              href="#technology"
              className="text-[#E6E6EA] hover:text-[#F04416] transition-colors w-fit"
            >
              Technology
            </a>
            <a
              href="#missions"
              className="text-[#E6E6EA] hover:text-[#F04416] transition-colors w-fit"
            >
              Missions
            </a>
          </div>

          {/* Column 3: Company Links */}
          <div className="flex flex-col gap-2.5">
            <span className="text-[#8C8C98] mb-0.5">Company</span>
            <a
              href="#careers"
              className="text-[#E6E6EA] hover:text-[#F04416] transition-colors w-fit"
            >
              Careers
            </a>
            <button
              type="button"
              onClick={() => setLegalDoc('privacy')}
              className="text-left text-[#E6E6EA] hover:text-[#F04416] transition-colors w-fit uppercase cursor-pointer"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => setLegalDoc('terms')}
              className="text-left text-[#E6E6EA] hover:text-[#F04416] transition-colors w-fit uppercase cursor-pointer"
            >
              Terms
            </button>
          </div>

          {/* Column 4: Direct Contact */}
          <div className="col-span-2 md:col-span-1 flex flex-col gap-2.5">
            <span className="text-[#8C8C98] mb-0.5">Contact</span>
            <a
              href="mailto:flight@drn-os.aero"
              className="text-[#E6E6EA] hover:text-[#F04416] transition-colors w-fit break-all"
            >
              FLIGHT@DRN-OS.AERO
            </a>
            <a
              href="tel:+41445804100"
              className="text-[#E6E6EA] hover:text-[#F04416] transition-colors w-fit tabular-nums"
            >
              +41 44 580 41 00
            </a>
          </div>
        </div>

        {/* Hairline Divider & Back to Top */}
        <div className="border-t border-white/[0.12] pt-5 flex items-center justify-end">
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.09em] uppercase text-[#B8B8C2] hover:text-[#F4F4F6] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F04416]"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Giant Halftone Dot-Matrix Wordmark */}
        <HalftoneWordmark />
      </div>

      {/* Legal Notice Modal */}
      <AnimatePresence>
        {legalDoc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="w-full max-w-md bg-[#141418] border border-white/[0.12] p-7 relative"
            >
              <button
                type="button"
                onClick={() => setLegalDoc(null)}
                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-[#9696A0] hover:text-[#F4F4F6]"
                aria-label="Close legal notice"
              >
                <X className="w-4 h-4" />
              </button>
              <h3 className="font-display text-[20px] font-medium text-[#F4F4F6] mb-3">
                {legalDoc === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
              </h3>
              <p className="text-[13px] leading-[1.65] text-[#9696A0] mb-5">
                {legalDoc === 'privacy'
                  ? 'Flight demonstration inquiries and job applications submitted through this website are used solely to respond to your request. Telemetry logs generated inside the aircraft remain stored locally on encrypted NVMe media unless explicitly synced by the operator.'
                  : 'Specifications listed for DRN · OS reflect laboratory flight tests under standard atmospheric conditions. Commercial operators remain responsible for complying with local civil aviation airspace regulations.'}
              </p>
              <button
                type="button"
                onClick={() => setLegalDoc(null)}
                className="px-5 py-2 bg-[#1C1C23] border border-white/15 text-[12px] font-medium text-[#F4F4F6] hover:border-[#F04416]"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </footer>
  );
}
