# Bryan Han — Portfolio

Personal portfolio for **Bryan Han**, a Computer Science student at Carleton University (AI/ML stream). The site highlights projects, skills, and contact info with a full-viewport hero featuring an interactive black-hole scene.

**Live demo:** add your deployed URL here after publishing.

## Features

- **Hero** — Three.js black hole with accretion disk, starfield, and shooting stars; responds to hover on the canvas
- **Scroll animations** — Spring-based section reveals (Framer Motion) for About, Projects, Skills, and Contact
- **Projects** — Cards with 3D tilt, glare, and links to live demos or GitHub
- **Skills** — Grouped, clickable skill pills
- **Accessible** — Respects `prefers-reduced-motion` (static hero fallback, simpler animations)
- **Responsive** — Layout adapts from mobile to desktop

## Tech stack

| Layer | Tools |
|--------|--------|
| UI | React 19, TypeScript |
| Build | Vite 6 |
| Motion | Framer Motion |
| 3D hero | Three.js |
| Styling | CSS (custom properties, no UI framework) |

## Getting started

**Requirements:** Node.js 18+ and npm.

```bash
git clone https://github.com/bryan-hans/bryan-han-portfolio.git
cd bryan-han-portfolio
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Do not open `index.html` directly — the app must run through the Vite dev server.

### Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Typecheck and build to `dist/` |
| `npm run preview` | Serve the production build locally |

## Project structure

```
src/
├── App.tsx              # Page layout and routes
├── components/
│   ├── Hero.tsx         # Hero copy and layout
│   ├── HeroVisual.tsx   # Three.js scene (stars, black hole)
│   ├── About.tsx
│   ├── Projects.tsx
│   ├── ProjectCard.tsx
│   ├── Skills.tsx
│   ├── Contact.tsx
│   ├── Header.tsx
│   └── motion.tsx       # Shared animation variants
├── data/
│   └── content.ts       # Nav, projects, skills, contact copy
└── hooks/               # Scroll / section helpers
public/
├── favicon.svg
└── resume.pdf           # Linked from hero & header
```

Edit **`src/data/content.ts`** to update projects, skills, facts, and social links without touching component logic.

## Deploy

1. Run `npm run build`.
2. Upload the **`dist/`** folder to any static host (Vercel, Netlify, GitHub Pages, Render static site, etc.).
3. Ensure **`public/resume.pdf`** exists before building so the Resume button works.

For GitHub Pages, set the site base in `vite.config.ts` if the repo is not served from the domain root.

## Customization

- **Hero text** — `src/components/Hero.tsx`
- **Site content** — `src/data/content.ts`
- **Colors & layout** — `src/index.css` (`:root` variables)
- **3D hero** — `src/components/HeroVisual.tsx` (star counts, black hole motion, comets)

## License

Personal portfolio — all rights reserved unless you choose to add an open-source license.

## Contact

- **Email:** bryanhan@cmail.carleton.ca
- **GitHub:** [bryan-hans](https://github.com/bryan-hans)
- **LinkedIn:** [bryanhan](https://www.linkedin.com/in/bryanhan-/)
