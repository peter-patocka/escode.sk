# Escode.sk

## Purpose

Professional website for escode.sk - providing Software Development, Testing and Consulting Services. This repository hosts a React-based Progressive Web Application (PWA) showcasing company services and portfolio.

Live demo: https://www.escode.sk

## Tech Stack

- **Frontend Framework**: React 18.3
- **Language**: TypeScript
- **Build Tool**: React Scripts (Create React App)
- **Animations**: React Spring
- **Deployment**: GitHub Pages
- **PWA**: Service Worker enabled

## Installation

Install project dependencies using npm:

```bash
npm install
```

## Local Development

To run the project locally in development mode:

```bash
npm start
```

This will start the development server at `http://localhost:3000`. The page will automatically reload when you make changes.

## Testing

Run the test suite:

```bash
npm test
```

For a single test run (non-watch mode):

```bash
npm test -- --watchAll=false
```

## Build

Create a production build:

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

## Deployment

Deploy the built application to GitHub Pages:

```bash
npm run deploy
```

This command will:
1. Create a production build (`npm run build`)
2. Deploy to GitHub Pages with custom CNAME configuration for www.escode.sk

**Note**: Deployment is automated via CI/CD when changes are merged to the master branch.
## Design system & motion ("Keycap")

The site is a single-page React app built around the Escode name: **Esc** as a keyboard key.

- **Brand mark** – the navy "Esc" keycap with a blue glow and `</>` glyph. Source artwork: `docs/brand/escode-logo.png`. `public/favicon.svg` (and `LogoKey` in `src/components/ui.tsx`) is a simplified vector version used for 16–96 px; the 180/192/512 px icons are rendered from the artwork.
- **Tokens** – `src/index.css`: cool paper `#EEF2F7`, deep navy `#070C1A`, key navy `#0E182D`, electric blue `#0A8DFF` / glow `#0A9DFF` (AA text variant `#0062C4`), fonts *Bricolage Grotesque* + *IBM Plex Mono* (Google Fonts, loaded async).
- **Keycap component** – `.kc` (+ `.kc--accent` = the brand key, `.kc--ink`): every pressable element has height and travels when pressed.
- **Content** – all copy and company facts live in `src/content.ts`.
- **Motion helpers** – `src/lib/motion.ts` (reveal observer, in-view, sticky/through scroll progress, magnetic hover, reduced-motion hooks). All motion respects `prefers-reduced-motion`.
- **Sections** – `src/sections/*`:
  - Hero with a Canvas 2D isometric keyboard (`src/components/hero/KeyboardCanvas.tsx`) – reacts to clicks, taps and the visitor's real keyboard, types by itself when idle, pauses off-screen.
  - Quotes carousel, services explorer (function-key tabs), sticky "Analyze / Test / Report" story, the *Communication + Defined requirements = SUCCESS* equation with a user-perspective demo, teambuilding (rollable d20, workshop steps), contact form, keycap footer.
- **Contact form** – still posts `name`, `email`, `message`, `recaptchaResponse` to `https://api.escode.sk/form-08df.php`; if the request fails, the visitor is offered a pre-filled e-mail link.

No new runtime dependencies were added (`@react-spring/web` and `classnames` were removed).

> Note: `.github/workflows/deploy.yml` triggers on pushes to `master`, but the default branch is `main`, so deployments currently need `npm run deploy`.
