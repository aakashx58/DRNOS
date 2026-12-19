'use client';

import { useState, FormEvent } from 'react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface Role {
  id: string;
  title: string;
  team: string;
  location: string;
  type: string;
}

const OPEN_ROLES: Role[] = [
  {
    id: 'flight-controls',
    title: 'Senior Flight Controls Engineer',
    team: 'Guidance & Navigation',
    location: 'Zurich',
    type: 'Full-Time',
  },
  {
    id: 'carbon-composites',
    title: 'Carbon Composites Lead',
    team: 'Airframe Manufacturing',
    location: 'Munich',
    type: 'Full-Time',
  },
  {
    id: 'embedded-systems',
    title: 'Embedded Systems Architect (Rust / C++)',
    team: 'Avionics Kernel',
    location: 'San Francisco',
    type: 'Full-Time',
  },
  {
    id: 'perception',
    title: 'Computer Vision Engineer — Stereo Depth',
    team: 'Autonomy',
    location: 'Zurich',
    type: 'Full-Time',
  },
];

export default function CareersSection() {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const openModal = (role: Role) => {
    setSelectedRole(role);
    setSubmitted(false);
    setError('');
  };

  const closeModal = () => {
    setSelectedRole(null);
    setError('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!applicantName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(applicantEmail.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitted(true);
    setApplicantName('');
    setApplicantEmail('');
    setPortfolioUrl('');
  };

  return (
    <section
      id="careers"
      className="relative w-full bg-[#111115] border-b border-white/[0.08]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-20 lg:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-[13px] font-medium text-[#9696A0] mb-3">
              Join The Team
            </p>
            <h2 className="font-display font-medium text-[#F4F4F6] text-[clamp(1.85rem,3vw,2.5rem)] leading-[1.1] tracking-[-0.02em] text-balance">
              Build autonomous aircraft with us
            </h2>
          </div>
          <p className="text-[14px] text-[#9696A0] max-w-[38ch] leading-[1.6]">
            Small engineering squads across Zurich, Munich, and San Francisco
            shipping flight-critical hardware and software.
          </p>
        </div>

        <div className="border-t border-white/[0.08] divide-y divide-white/[0.08]">
          {OPEN_ROLES.map((role) => (
            <button
              key={role.id}
              type="button"
              onClick={() => openModal(role)}
              className="w-full py-6 px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left group hover:bg-white/[0.02] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F04416]"
            >
              <div>
                <div className="font-display text-[19px] font-medium text-[#F4F4F6] group-hover:text-white transition-colors">
                  {role.title}
                </div>
                <div className="text-[13px] text-[#9696A0] mt-1 flex items-center gap-2">
                  <span>{role.team}</span>
                  <span aria-hidden="true">·</span>
                  <span>{role.location}</span>
                  <span aria-hidden="true">·</span>
                  <span>{role.type}</span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium tracking-[0.06em] text-[#C8C8D0] group-hover:text-[#F04416] transition-colors whitespace-nowrap shrink-0">
                <span>Apply</span>
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Role Application Modal */}
      <AnimatePresence>
        {selectedRole && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="role-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-lg chamfer-tr bg-[#141418] border border-white/[0.12] p-7 sm:p-8 relative"
            >
              <button
                type="button"
                onClick={closeModal}
                className="absolute top-5 right-5 w-9 h-9 flex items-center justify-center text-[#9696A0] hover:text-[#F4F4F6] border border-white/[0.08] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F04416]"
                aria-label="Close application form"
              >
                <X className="w-4 h-4" />
              </button>

              <p className="text-[12px] text-[#9696A0] mb-2">
                {selectedRole.team} · {selectedRole.location}
              </p>
              <h3
                id="role-modal-title"
                className="font-display text-[22px] font-medium text-[#F4F4F6] pr-10 mb-6"
              >
                {selectedRole.title}
              </h3>

              {submitted ? (
                <div className="py-6">
                  <div className="w-10 h-10 bg-[#F04416] flex items-center justify-center mb-4">
                    <Check className="w-5 h-5 text-white" />
                  </div>
                  <h4 className="font-display text-[19px] font-medium text-[#F4F4F6] mb-2">
                    Application received
                  </h4>
                  <p className="text-[14px] text-[#9696A0] leading-[1.6] mb-6">
                    Thank you for applying to join our {selectedRole.location}{' '}
                    engineering squad. Our hiring lead will review your note and
                    follow up within five business days.
                  </p>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-6 py-2.5 bg-[#1C1C23] border border-white/15 text-[13px] font-medium text-[#F4F4F6] hover:border-[#F04416] transition-colors"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div>
                    <label
                      htmlFor="apply-name"
                      className="block text-[12px] font-medium text-[#C8C8D0] mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="apply-name"
                      type="text"
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full px-3.5 py-2.5 bg-[#0D0D10] border border-white/[0.12] text-[14px] text-[#F4F4F6] placeholder:text-[#9696A0]/60 focus:outline-none focus:border-[#F04416]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="apply-email"
                      className="block text-[12px] font-medium text-[#C8C8D0] mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="apply-email"
                      type="email"
                      value={applicantEmail}
                      onChange={(e) => setApplicantEmail(e.target.value)}
                      placeholder="alex@domain.com"
                      className="w-full px-3.5 py-2.5 bg-[#0D0D10] border border-white/[0.12] text-[14px] text-[#F4F4F6] placeholder:text-[#9696A0]/60 focus:outline-none focus:border-[#F04416]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="apply-link"
                      className="block text-[12px] font-medium text-[#C8C8D0] mb-1.5"
                    >
                      Portfolio, GitHub, or LinkedIn (optional)
                    </label>
                    <input
                      id="apply-link"
                      type="url"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://"
                      className="w-full px-3.5 py-2.5 bg-[#0D0D10] border border-white/[0.12] text-[14px] text-[#F4F4F6] placeholder:text-[#9696A0]/60 focus:outline-none focus:border-[#F04416]"
                    />
                  </div>

                  {error && (
                    <p
                      className="text-[13px] text-[#FF7A56]"
                      role="alert"
                    >
                      {error}
                    </p>
                  )}

                  <div className="pt-2 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="px-5 py-2.5 text-[13px] font-medium text-[#9696A0] hover:text-[#F4F4F6]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="relative px-7 py-2.5 bg-[#1C1C23] border border-white/15 hover:bg-[#25252E] text-[13px] font-medium text-[#F4F4F6] transition-colors"
                    >
                      <span
                        className="absolute left-[-1px] top-[-1px] bottom-[-1px] w-[3px] bg-[#F04416]"
                        aria-hidden="true"
                      />
                      <span
                        className="absolute right-[-1px] top-[-1px] bottom-[-1px] w-[3px] bg-[#F04416]"
                        aria-hidden="true"
                      />
                      <span>Submit Application</span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
