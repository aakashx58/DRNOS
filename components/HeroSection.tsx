'use client';

import { Globe, Compass } from 'lucide-react';
import { motion } from 'motion/react';
import HeroDroneScene from './HeroDroneScene';
import MobileFlightPreview from './MobileFlightPreview';

export default function HeroSection() {
  return (
    <section
      id="top"
      className="relative w-full min-h-[calc(100svh-72px)] hero-atmosphere border-b border-white/[0.08] overflow-hidden"
    >
      {/* Background Real-Time 3D Stealth Quadcopter */}
      <HeroDroneScene />

      {/* Subtle architectural concentric orbital reticle arcs framing the drone */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        aria-hidden="true"
      >
        <div className="relative w-[560px] h-[560px] sm:w-[680px] sm:h-[680px] lg:w-[760px] lg:h-[760px]">
          {/* Outer delicate orbital ring */}
          <div className="absolute inset-0 rounded-full border border-white/[0.09] orbit-slow">
            <span className="absolute top-[11%] left-[19%] text-[11px] font-mono text-white/40 select-none">
              +
            </span>
            <span className="absolute bottom-[16%] right-[14%] text-[11px] font-mono text-white/40 select-none">
              +
            </span>
          </div>

          {/* Inner technical ring arc */}
          <div className="absolute inset-[18%] rounded-full border border-dashed border-white/[0.07] orbit-slow-reverse" />

          {/* Lower-right target reticle ring matching reference composition */}
          <div className="hidden sm:flex absolute right-[13%] bottom-[27%] w-12 h-12 rounded-full border border-dashed border-white/35 items-center justify-center">
            <span className="text-[12px] font-mono text-white/65 leading-none">
              ×
            </span>
          </div>

          {/* Upper-left subtle crosshair node */}
          <div className="hidden sm:flex absolute left-[28%] top-[18%] w-8 h-8 rounded-full border border-white/15 items-center justify-center">
            <span className="text-[10px] font-mono text-white/45 leading-none">
              ×
            </span>
          </div>
        </div>
      </div>

      {/* Subtle exposed vertical grid hairlines (matching 1440px reference framing) */}
      <div
        className="pointer-events-none max-w-[1440px] mx-auto absolute inset-0 hidden lg:grid grid-cols-12"
        aria-hidden="true"
      >
        <div className="col-span-3 border-r border-white/[0.06]" />
        <div className="col-span-6 border-r border-white/[0.06]" />
        <div className="col-span-3" />
      </div>

      {/* Hero Foreground Content Grid */}
      <div className="relative z-10 max-w-[1440px] mx-auto min-h-[calc(100svh-72px)] px-5 sm:px-8 pt-10 lg:pt-12 pb-0 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 items-stretch">
        {/* LEFT COLUMN: Headline (Top) + Mobile Application Card (Bottom) */}
        <div className="lg:col-span-4 xl:col-span-3 flex flex-col justify-between gap-10 lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:pr-6"
          >
            <div className="flex items-center gap-3 text-[13px] font-medium text-[#C8C8D0] mb-5">
              <span className="w-6 h-[2px] bg-white/30" aria-hidden="true" />
              <span>Made For Every Mission</span>
            </div>

            <h1 className="font-display font-medium text-[#F4F4F6] text-[clamp(2.5rem,4.4vw,3.75rem)] leading-[1.06] tracking-[-0.025em] text-balance">
              Take Flight
              <br />
              <span className="inline-flex items-baseline gap-3">
                <span>Beyond Limits</span>
                <span
                  className="inline-grid grid-cols-2 gap-1 translate-y-[-4px] shrink-0"
                  aria-hidden="true"
                >
                  <span className="w-2 h-2 bg-white/25" />
                  <span className="w-2 h-2 bg-white/55" />
                  <span className="w-2 h-2 bg-white/55" />
                  <span className="w-2 h-2 bg-[#F04416]" />
                </span>
              </span>
            </h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[340px]"
          >
            <MobileFlightPreview />
          </motion.div>
        </div>

        {/* CENTER COLUMN: Open Space Showcasing the 3D Drone + Bracketed CTA at Bottom */}
        <div className="lg:col-span-4 xl:col-span-6 flex flex-col justify-end items-center min-h-[260px] lg:min-h-0 pb-10 lg:pb-12">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-4"
          >
            <a
              href="#features"
              className="group relative inline-flex items-center justify-center px-10 py-4 bg-[#1A1A20]/92 border border-white/[0.12] hover:bg-[#22222A] transition-colors duration-150 text-[12px] font-medium tracking-[0.14em] uppercase text-[#F4F4F6] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F04416]"
            >
              {/* Signature Signal-Orange Left & Right Brackets */}
              <span
                className="absolute left-[-1px] top-[-1px] bottom-[-1px] w-[3px] bg-[#F04416] transition-transform duration-150 group-hover:scale-y-110"
                aria-hidden="true"
              />
              <span
                className="absolute right-[-1px] top-[-1px] bottom-[-1px] w-[3px] bg-[#F04416] transition-transform duration-150 group-hover:scale-y-110"
                aria-hidden="true"
              />
              <span>Explore More</span>
            </a>
          </motion.div>
        </div>

        {/* RIGHT COLUMN: Trusted By Creators Card (Top) + Innovators Worldwide (Bottom) */}
        <div className="lg:col-span-4 xl:col-span-3 flex flex-col justify-between gap-10 pb-10 lg:pb-12 lg:pl-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="relative chamfer-tr bg-[#141418]/90 border border-white/[0.08] p-6"
          >
            <div className="w-9 h-9 bg-[#F04416] flex items-center justify-center mb-5">
              <Globe className="w-4 h-4 text-white" />
            </div>
            <h2 className="text-[19px] font-display font-medium text-[#F4F4F6] tracking-[-0.01em] mb-2.5">
              Trusted By Creators
            </h2>
            <p className="text-[13px] leading-[1.6] text-[#9696A0]">
              From aerial cinematographers to structural engineers, over 4,200
              flight teams rely on DRN · OS every day.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative lg:px-2"
          >
            <div className="w-8 h-8 flex items-center justify-start mb-3 text-white/40">
              <Compass className="w-5 h-5" />
            </div>
            <h2 className="text-[19px] font-display font-medium text-[#F4F4F6] tracking-[-0.01em] mb-2.5">
              Innovators Worldwide
            </h2>
            <p className="text-[13px] leading-[1.6] text-[#9696A0]">
              Whether filming alpine ridges, inspecting power corridors, or
              running autonomous site surveys, our platform holds steady under
              pressure.
            </p>
            <div className="mt-5 flex items-center gap-2 text-[12px] font-mono tabular-nums text-[#9696A0]">
              <span>42 min flight</span>
              <span aria-hidden="true">·</span>
              <span>18 km link</span>
              <span aria-hidden="true">·</span>
              <span>IP55</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
