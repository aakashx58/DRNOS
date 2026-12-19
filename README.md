# DRN · OS

Landing page for **DRN · OS**, an autonomous aerial operating system and carbon-fiber quadcopter platform. Built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Three.js, and Framer Motion (`motion`).

<img width="2608" height="1496" alt="Macbook-Air-localhost (7)" src="https://github.com/user-attachments/assets/9061b104-e2e4-4528-b454-cc0df67a64cc" />

## Features

- **Interactive 3D Hero Centerpiece**: Procedural matte-carbon stealth quadcopter rendered in Three.js (`HeroDroneScene`) with pointer-reactive banking, spinning rotors, studio PBR lighting (`RoomEnvironment`), and a software WebGL performance guard.
- **Mobile Flight App Preview**: Interactive HTML5 Canvas route map with switchable waypoints (`Neon Bridge`, `North Ridge`, `Pier 04`) and live telemetry readouts.
- **Capabilities & Optics**: Flight profile switcher (`Cinema`, `Inspect`, `Sport`) with dynamic performance readouts and a simulated optical / thermal IR sensor feed toggle.
- **Hardware Architecture**: Interactive subsystem specification ledger (`Airframe`, `Avionics`, `Propulsion`, `Optics`, `Link`) using tabular monospaced figures.
- **Field Missions, Careers & Contact**: Case studies with quantified outcomes, an open roles directory with a validated application modal, and a validated flight demo request form.
- **Halftone Dot-Matrix Footer**: Four-column monospaced directory, back-to-top navigation, legal notice dialogs, and an interactive canvas halftone `drn·os` wordmark.

## Tech Stack

- **Framework**: Next.js 15.4 (App Router)
- **UI & Styling**: React 19, Tailwind CSS v4, `lucide-react`, `motion`
- **3D & Graphics**: Three.js, HTML5 Canvas 2D
- **Typography**: Outfit, Manrope, IBM Plex Mono (via `next/font/google`)
- **Language**: TypeScript 5

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure environment variables (optional for the static landing page):

   ```bash
   cp .env.example .env.local
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000` in your browser.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server on port 3000 |
| `npm run build` | Build the production application |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint across the workspace |
| `npm run clean` | Clear cached Next.js build output |

## Project Structure

```text
├── app/
│   ├── globals.css          # Tailwind v4 theme tokens and chamfered styles
│   ├── layout.tsx           # Root layout, Google Fonts, and metadata
│   └── page.tsx             # Landing page composition
├── components/
│   ├── Header.tsx           # 3-zone sticky top navigation bar & mobile drawer
│   ├── HeroSection.tsx      # Full-viewport hero grid & CTA
│   ├── HeroDroneScene.tsx   # Procedural Three.js stealth quadcopter
│   ├── MobileFlightPreview.tsx # Canvas flight route map preview
│   ├── CapabilitiesSection.tsx # Flight profiles & optical/thermal canvas
│   ├── TechnologySection.tsx   # Subsystem spec tabs & ledger
│   ├── MissionsSection.tsx     # Field case studies
│   ├── CareersSection.tsx      # Open roles & application modal
│   ├── ContactSection.tsx      # Validated demo request form
│   └── Footer.tsx              # Monospaced directory & halftone wordmark
├── hooks/
│   └── use-mobile.ts        # Viewport media-query hook
├── lib/
│   └── utils.ts             # Class name merge utility
└── .vscode/
    └── launch.json          # VS Code debug configurations
```

## Debugging in VS Code

Open the **Run and Debug** panel in VS Code and select one of the configurations from `.vscode/launch.json`:

- **Next.js: debug server-side** — Launches `npm run dev` with Node.js debugging attached.
- **Next.js: debug client-side** — Opens Chrome attached to `http://localhost:3000`.
- **Next.js: debug full stack** — Launches the server and automatically attaches the browser debugger once ready.

## Environment Variables

Defined in `.env.example`:

- `GEMINI_API_KEY`: Optional server-side API key placeholder.
- `APP_URL`: Optional hosted application base URL.
