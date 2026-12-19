'use client';

import { useState } from 'react';
import { Cpu, ArrowUpRight } from 'lucide-react';

interface Subsystem {
  id: string;
  label: string;
  title: string;
  description: string;
  highlightLabel: string;
  highlightValue: string;
  specs: Array<{ label: string; value: string }>;
}

const SUBSYSTEMS: Subsystem[] = [
  {
    id: 'airframe',
    label: 'Airframe',
    title: 'Monocoque Toray T800 carbon shell',
    description:
      'Compression-molded carbon chassis with integrated titanium landing skid knuckles and concealed antenna conduits cuts drag by 19% over open-frame cinema rigs.',
    highlightLabel: 'Takeoff Weight',
    highlightValue: '3.12 kg',
    specs: [
      { label: 'Diagonal Wheelbase', value: '684 mm' },
      { label: 'Folded Transport Volume', value: '410 × 268 × 142 mm' },
      { label: 'Ingress Protection', value: 'IP55 Weather Sealed' },
      { label: 'Operating Temperature', value: '-20°C to +48°C' },
      { label: 'Acoustic Signature (15 m)', value: '58 dBA' },
    ],
  },
  {
    id: 'avionics',
    label: 'Avionics',
    title: 'Redundant triple-IMU flight computer',
    description:
      'Dual isolated flight stacks continuously cross-vote attitude, barometric pressure, and optical flow estimates to eliminate single-point sensor drift.',
    highlightLabel: 'Control Loop Rate',
    highlightValue: '2.0 kHz',
    specs: [
      { label: 'Positioning Accuracy', value: '1.2 cm H / 1.8 cm V (RTK)' },
      { label: 'Stereo Vision Cameras', value: '6 × Global Shutter' },
      { label: 'Downward Radar Band', value: '77 GHz Millimeter-Wave' },
      { label: 'Onboard Compute', value: '42 TOPS INT8' },
      { label: 'Blackbox Logging', value: '64 GB Industrial NVMe' },
    ],
  },
  {
    id: 'propulsion',
    label: 'Propulsion',
    title: 'Field-oriented silent brushless drive',
    description:
      'Custom swept-tip folding propellers paired with sinusoidal ESCs keep rotor acoustics low over populated venues while delivering rapid vertical climb reserves.',
    highlightLabel: 'Endurance',
    highlightValue: '42 min',
    specs: [
      { label: 'Thrust-to-Weight Ratio', value: '3.4 : 1' },
      { label: 'Battery Chemistry', value: '8S LiHV Hot-Swap' },
      { label: 'Pack Capacity', value: '312 Wh' },
      { label: '0–100 km/h Sprint', value: '2.6 s' },
      { label: 'Rapid Charge (20–90%)', value: '28 min' },
    ],
  },
  {
    id: 'optics',
    label: 'Optics',
    title: 'Interchangeable stabilized payload bay',
    description:
      'Quick-release bayonet mount swaps between full-frame cinema optics, radiometric thermal cores, and narrowband multispectral inspection modules in under 20 seconds.',
    highlightLabel: 'Dynamic Range',
    highlightValue: '14.5 stops',
    specs: [
      { label: 'Primary Sensor', value: 'Full-Frame CMOS 8K' },
      { label: 'Internal Recording', value: 'ProRes RAW / 12-bit' },
      { label: 'Gimbal Angular Vibration', value: '±0.002° RMS' },
      { label: 'Thermal Resolution', value: '640 × 512 @ 60 Hz' },
      { label: 'Electronic ND Range', value: 'ND2 to ND512' },
    ],
  },
  {
    id: 'link',
    label: 'Link',
    title: 'Triple-band encrypted command link',
    description:
      'Frequency-hopping radios across 2.4 GHz, 5.8 GHz, and LTE/5G fallback maintain crisp 1080p60 low-latency video behind bridges and rocky terrain.',
    highlightLabel: 'Video Bitrate',
    highlightValue: '85 Mbps',
    specs: [
      { label: 'Line-of-Sight Range', value: '18.4 km' },
      { label: 'Glass-to-Glass Latency', value: '32 ms' },
      { label: 'Encryption Standard', value: 'AES-256-GCM' },
      { label: 'Cellular Failover', value: 'Integrated eSIM 5G' },
      { label: 'Remote Pilot Handoff', value: 'Dual-Operator Ready' },
    ],
  },
];

export default function TechnologySection() {
  const [activeId, setActiveId] = useState<string>('airframe');
  const active =
    SUBSYSTEMS.find((item) => item.id === activeId) ?? SUBSYSTEMS[0];

  return (
    <section
      id="technology"
      className="relative w-full bg-[#111115] border-b border-white/[0.08]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-20 lg:py-28">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div>
            <p className="text-[13px] font-medium text-[#9696A0] mb-3">
              Hardware Architecture
            </p>
            <h2 className="font-display font-medium text-[#F4F4F6] text-[clamp(1.85rem,3.2vw,2.75rem)] leading-[1.1] tracking-[-0.02em] text-balance">
              Engineered for repeatable precision
            </h2>
          </div>

          {/* Interactive Subsystem Selector */}
          <div
            className="flex flex-wrap items-center gap-1 border border-white/[0.08] bg-[#0D0D10] p-1 self-start"
            role="tablist"
            aria-label="Hardware Subsystems"
          >
            {SUBSYSTEMS.map((sub) => {
              const selected = sub.id === activeId;
              return (
                <button
                  key={sub.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveId(sub.id)}
                  className={`px-4 py-2 text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F04416] ${
                    selected
                      ? 'bg-[#1C1C23] text-[#F4F4F6] border border-[#F04416]/70'
                      : 'text-[#9696A0] border border-transparent hover:text-[#F4F4F6]'
                  }`}
                >
                  {sub.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch border-t border-white/[0.08] pt-10">
          {/* Left Narrative + Key Highlight Figure */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-10">
            <div>
              <div className="flex items-center gap-2 text-[12px] font-mono text-[#9696A0] mb-4">
                <Cpu className="w-3.5 h-3.5 text-[#F04416]" />
                <span>{active.label} Subsystem</span>
              </div>
              <h3 className="font-display text-[26px] font-medium text-[#F4F4F6] leading-[1.2] tracking-[-0.015em] mb-4">
                {active.title}
              </h3>
              <p className="text-[15px] leading-[1.65] text-[#9696A0] max-w-[46ch]">
                {active.description}
              </p>
            </div>

            <div className="chamfer-tr bg-[#16161B] border border-white/[0.08] p-6 flex items-end justify-between gap-4">
              <div>
                <div className="text-[12px] text-[#9696A0] mb-1">
                  {active.highlightLabel}
                </div>
                <div className="font-mono text-[32px] font-medium text-[#F4F4F6] tabular-nums leading-none">
                  {active.highlightValue}
                </div>
              </div>
              <a
                href="#contact"
                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#F4F4F6] hover:text-[#F04416] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Request Datasheet</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Right Specification Ledger Table */}
          <div className="lg:col-span-7 bg-[#0D0D10] border border-white/[0.08] divide-y divide-white/[0.08]">
            {active.specs.map((spec) => (
              <div
                key={spec.label}
                className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <span className="text-[14px] text-[#9696A0]">{spec.label}</span>
                <span className="font-mono text-[14px] font-medium text-[#F4F4F6] tabular-nums">
                  {spec.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
