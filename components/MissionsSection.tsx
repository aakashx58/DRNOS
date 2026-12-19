'use client';

interface MissionCase {
  id: string;
  sector: string;
  location: string;
  metric: string;
  metricLabel: string;
  title: string;
  summary: string;
  quote: string;
  author: string;
  role: string;
}

const MISSIONS: MissionCase[] = [
  {
    id: 'alpine-grid',
    sector: 'Grid Inspection',
    location: 'Valais, Switzerland',
    metric: '-62%',
    metricLabel: 'Inspection turnaround across 48 km corridor',
    title: 'High-voltage transmission audit in winter crosswinds',
    summary:
      'Dual-spectrum payloads captured thermal anomalies across 184 steel pylons in two flight shifts without de-energizing the alpine line.',
    quote:
      'Station-keeping held steady at 42 km/h side gusts while our engineers flagged three overheating insulator clamps directly from the tablet feed.',
    author: 'Martin Keller',
    role: 'Lead Grid Surveyor, Helvetia Transmission',
  },
  {
    id: 'coastal-cinema',
    sector: 'Cinematography',
    location: 'Reykjanes, Iceland',
    metric: '18 min',
    metricLabel: 'Continuous 8K/60p tracking take',
    title: 'Single-battery ridge pursuit for feature documentary',
    summary:
      'Pre-programmed terrain-locked paths let the camera operator focus purely on lens framing while flying low over basalt cliffs in dusk fog.',
    quote:
      'The low acoustic floor meant we recorded usable ambient wind audio from 20 meters away—something impossible with our previous cinema rig.',
    author: 'Hannah Lindholm',
    role: 'Director of Photography, Northline Film Unit',
  },
  {
    id: 'port-mapping',
    sector: 'Maritime Survey',
    location: 'Rotterdam, Netherlands',
    metric: '99.4%',
    metricLabel: 'Waypoint repeatability over 140 sorties',
    title: 'Automated weekly container terminal volumetric scans',
    summary:
      'Scheduled dawn flights synced directly to fleet cloud storage produced sub-centimeter elevation models comparing crane berth subsidence.',
    quote:
      'Swapping packs and launching repeatable night-to-dawn passes cut manual total-station survey hours across Pier 04 by more than half.',
    author: 'Tomasz Nowak',
    role: 'Port Infrastructure Lead, Maas Freight Group',
  },
];

export default function MissionsSection() {
  return (
    <section
      id="missions"
      className="relative w-full bg-[#0D0D10] border-b border-white/[0.08]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-20 lg:py-28">
        <div className="mb-14 pb-8 border-b border-white/[0.08] flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[13px] font-medium text-[#9696A0] mb-3">
              Field Evidence
            </p>
            <h2 className="font-display font-medium text-[#F4F4F6] text-[clamp(1.85rem,3.2vw,2.75rem)] leading-[1.1] tracking-[-0.02em] text-balance">
              Proven across extreme environments
            </h2>
          </div>
          <div className="text-[13px] font-mono tabular-nums text-[#9696A0]">
            <span>4,200+ active teams</span>
            <span aria-hidden="true"> · </span>
            <span>38 countries</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {MISSIONS.map((mission) => (
            <article
              key={mission.id}
              className="chamfer-tr bg-[#141418] border border-white/[0.08] p-7 flex flex-col justify-between gap-8"
            >
              <div>
                <div className="text-[12px] text-[#9696A0] mb-5 flex items-center gap-2">
                  <span>{mission.sector}</span>
                  <span aria-hidden="true">·</span>
                  <span>{mission.location}</span>
                </div>

                <div className="font-mono text-[38px] font-medium text-[#F4F4F6] tabular-nums leading-none mb-2">
                  {mission.metric}
                </div>
                <p className="text-[12px] text-[#F04416] mb-6">
                  {mission.metricLabel}
                </p>

                <h3 className="font-display text-[20px] font-medium text-[#F4F4F6] leading-[1.25] tracking-[-0.01em] mb-3">
                  {mission.title}
                </h3>
                <p className="text-[14px] leading-[1.6] text-[#9696A0]">
                  {mission.summary}
                </p>
              </div>

              <div className="pt-6 border-t border-white/[0.08]">
                <blockquote className="text-[13px] leading-[1.6] text-[#C8C8D0] mb-4">
                  “{mission.quote}”
                </blockquote>
                <div className="text-[13px] font-medium text-[#F4F4F6]">
                  {mission.author}
                </div>
                <div className="text-[12px] text-[#9696A0]">{mission.role}</div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
