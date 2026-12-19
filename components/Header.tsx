'use client';

import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Technology', href: '#technology' },
  { label: 'Missions', href: '#missions' },
  { label: 'Careers', href: '#careers' },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-[#0D0D10]/95 border-b border-white/[0.08]">
      <div className="max-w-[1440px] mx-auto h-16 md:h-[72px] px-5 sm:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="flex items-center gap-3 text-[17px] font-display font-medium tracking-[0.14em] text-[#F4F4F6] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F04416]"
          aria-label="DRN OS Home"
        >
          <span
            className="grid grid-cols-2 gap-[3px] shrink-0"
            aria-hidden="true"
          >
            <span className="w-[5px] h-[5px] bg-[#F4F4F6]" />
            <span className="w-[5px] h-[5px] bg-[#F4F4F6]/35" />
            <span className="w-[5px] h-[5px] bg-[#F4F4F6]/35" />
            <span className="w-[5px] h-[5px] bg-[#F04416]" />
          </span>
          <span>DRN · OS</span>
        </a>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav
          className="hidden md:flex items-center gap-8 lg:gap-12 text-[13px] font-medium tracking-[0.06em] text-[#9696A0]"
          aria-label="Primary Navigation"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#F4F4F6] transition-colors duration-150 whitespace-nowrap shrink-0 py-1 relative after:absolute after:left-0 after:right-0 after:bottom-0 after:h-px after:bg-[#F04416] after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-200 focus-visible:outline-none focus-visible:text-[#F4F4F6]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Drawer Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#contact"
            className="hidden md:inline-flex items-center justify-center px-5 py-2 text-[12px] font-medium tracking-[0.08em] text-[#F4F4F6] border border-white/15 bg-[#16161B] hover:border-[#F04416] hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F04416]"
          >
            Contact
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#F4F4F6] border border-white/15 bg-[#16161B] hover:border-[#F04416] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F04416]"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <Menu className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden border-t border-white/[0.08] bg-[#0D0D10] px-5 py-5 flex flex-col gap-4"
            aria-label="Mobile Navigation"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-[15px] font-medium text-[#F4F4F6] py-2 border-b border-white/[0.06] flex items-center justify-between"
              >
                <span>{link.label}</span>
                <span className="w-1.5 h-1.5 bg-[#F04416]/70" aria-hidden="true" />
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center px-5 py-3 text-[13px] font-medium tracking-[0.06em] text-white bg-[#16161B] border border-[#F04416]/60 hover:bg-[#F04416]/15 transition-colors"
            >
              Contact
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
