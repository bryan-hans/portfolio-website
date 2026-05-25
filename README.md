# Bryan Han — Portfolio

**Live demo:** https://bryanhanportfolio.netlify.app/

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

## Customization

- **Hero text** — `src/components/Hero.tsx`
- **Site content** — `src/data/content.ts`
- **Colors & layout** — `src/index.css` (`:root` variables)
- **3D hero** — `src/components/HeroVisual.tsx` (star counts, black hole motion, comets)


## Contact

- **Email:** bryanhan@cmail.carleton.ca
- **GitHub:** [bryan-hans](https://github.com/bryan-hans)
- **LinkedIn:** [bryanhan](https://www.linkedin.com/in/bryanhan-/)
