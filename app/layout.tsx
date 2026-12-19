import type { Metadata } from 'next';
import { Outfit, Manrope, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-outfit',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-manrope',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'DRN · OS — Take Flight Beyond Limits',
  description:
    'Autonomous aerial operating system and stealth carbon quadcopter platform built for precision cinematography, infrastructure inspection, and industrial missions.',
  openGraph: {
    title: 'DRN · OS — Take Flight Beyond Limits',
    description:
      'Autonomous aerial operating system and stealth carbon quadcopter platform built for precision cinematography, infrastructure inspection, and industrial missions.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DRN · OS — Take Flight Beyond Limits',
    description:
      'Autonomous aerial operating system and stealth carbon quadcopter platform built for precision cinematography, infrastructure inspection, and industrial missions.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${manrope.variable} ${ibmPlexMono.variable} dark scroll-smooth`}
    >
      <body
        className="bg-[#0D0D10] text-[#F4F4F6] font-sans antialiased overflow-x-hidden selection:bg-[#F04416]/30 selection:text-white"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
