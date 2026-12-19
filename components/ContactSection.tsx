'use client';

import { useState, FormEvent } from 'react';
import { Check } from 'lucide-react';

const MISSION_TYPES = [
  'Aerial Cinematography',
  'Infrastructure Inspection',
  'Autonomous Mapping',
  'Custom Enterprise Fleet',
];

export default function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [missionType, setMissionType] = useState(MISSION_TYPES[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name or organization.');
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      setError('Please provide a valid work email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <section
      id="contact"
      className="relative w-full bg-[#0D0D10] border-b border-white/[0.08]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-20 lg:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        <div className="lg:col-span-5">
          <p className="text-[13px] font-medium text-[#9696A0] mb-3">
            Schedule Flight Demo
          </p>
          <h2 className="font-display font-medium text-[#F4F4F6] text-[clamp(1.85rem,3.2vw,2.75rem)] leading-[1.1] tracking-[-0.02em] text-balance mb-5">
            Ready to test DRN · OS on your next mission?
          </h2>
          <p className="text-[15px] leading-[1.65] text-[#9696A0] max-w-[42ch] mb-8">
            Request a technical specification package, pricing sheet, or live
            flight demonstration with our field engineering team.
          </p>

          <div className="space-y-3 text-[13px] text-[#9696A0] pt-6 border-t border-white/[0.08]">
            <div>
              <span className="text-[#F4F4F6] font-medium">Direct Desk: </span>
              <span className="font-mono">flight@drn-os.aero</span>
            </div>
            <div>
              <span className="text-[#F4F4F6] font-medium">Engineering Labs: </span>
              <span>Zurich · Munich · San Francisco</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 chamfer-tr-lg bg-[#141418] border border-white/[0.08] p-7 sm:p-10">
          {submitted ? (
            <div className="py-8">
              <div className="w-11 h-11 bg-[#F04416] flex items-center justify-center mb-5">
                <Check className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-display text-[24px] font-medium text-[#F4F4F6] mb-3">
                Request logged for {name}
              </h3>
              <p className="text-[15px] leading-[1.65] text-[#9696A0] max-w-[48ch] mb-6">
                We have sent confirmation to{' '}
                <span className="text-[#F4F4F6] font-mono text-[13px]">
                  {email}
                </span>
                . A flight systems specialist for{' '}
                <span className="text-[#F4F4F6]">{missionType}</span> will
                respond within one business day.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setMessage('');
                }}
                className="px-6 py-2.5 bg-[#1C1C23] border border-white/15 text-[13px] font-medium text-[#F4F4F6] hover:border-[#F04416] transition-colors"
              >
                Send another inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-[12px] font-medium text-[#C8C8D0] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Claire Bennett"
                    className="w-full px-4 py-3 bg-[#0D0D10] border border-white/[0.12] text-[14px] text-[#F4F4F6] placeholder:text-[#9696A0]/60 focus:outline-none focus:border-[#F04416] transition-colors"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-[12px] font-medium text-[#C8C8D0] mb-1.5"
                  >
                    Work Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="claire@company.com"
                    className="w-full px-4 py-3 bg-[#0D0D10] border border-white/[0.12] text-[14px] text-[#F4F4F6] placeholder:text-[#9696A0]/60 focus:outline-none focus:border-[#F04416] transition-colors"
                  />
                </div>
              </div>

              <div>
                <span className="block text-[12px] font-medium text-[#C8C8D0] mb-2">
                  Primary Mission Profile
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {MISSION_TYPES.map((type) => {
                    const selected = missionType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setMissionType(type)}
                        className={`px-4 py-2.5 text-left text-[13px] font-medium border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F04416] ${
                          selected
                            ? 'bg-[#1D1D24] border-[#F04416] text-[#F4F4F6]'
                            : 'bg-[#0D0D10] border-white/[0.1] text-[#9696A0] hover:text-[#F4F4F6] hover:border-white/25'
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-[12px] font-medium text-[#C8C8D0] mb-1.5"
                >
                  Mission Requirements (optional)
                </label>
                <textarea
                  id="contact-message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share payload weight, flight range, or target timeline..."
                  className="w-full px-4 py-3 bg-[#0D0D10] border border-white/[0.12] text-[14px] text-[#F4F4F6] placeholder:text-[#9696A0]/60 focus:outline-none focus:border-[#F04416] transition-colors resize-none"
                />
              </div>

              {error && (
                <p className="text-[13px] text-[#FF7A56]" role="alert">
                  {error}
                </p>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  className="group relative inline-flex items-center justify-center px-9 py-3.5 bg-[#1A1A20] border border-white/[0.14] hover:bg-[#23232B] transition-colors duration-150 text-[12px] font-medium tracking-[0.12em] uppercase text-[#F4F4F6] whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F04416]"
                >
                  <span
                    className="absolute left-[-1px] top-[-1px] bottom-[-1px] w-[3px] bg-[#F04416] transition-transform duration-150 group-hover:scale-y-110"
                    aria-hidden="true"
                  />
                  <span
                    className="absolute right-[-1px] top-[-1px] bottom-[-1px] w-[3px] bg-[#F04416] transition-transform duration-150 group-hover:scale-y-110"
                    aria-hidden="true"
                  />
                  <span>Request Flight Demo</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
