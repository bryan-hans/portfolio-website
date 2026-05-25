export const navLinks = [
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
] as const;

export const socialLinks = [
  {
    label: "GitHub",
    href: "https://github.com/bryan-hans",
    icon: "github" as const,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/bryanhan-/",
    icon: "linkedin" as const,
  },
];

export const facts = [
  { label: "School", value: "Carleton University" },
  { label: "Program", value: "BCS Honours, AI/ML Stream" },
  { label: "Expected grad", value: "April 2028" },
  { label: "Location", value: "Ottawa, ON" },
];

export const projects = [
  {
    title: "Slick & Sudsy",
    date: "Dec 2025 – Mar 2026",
    description:
      "Production booking platform for a mobile car detailing business. Replaced manual scheduling with automated bookings and email notifications, built with a JWT-secured admin dashboard.",
    href: "https://slick-and-sudsy.onrender.com/",
    tags: ["React", "Express", "MongoDB", "Tailwind"],
    accent: "#1a1a1a",
  },
  {
    title: "FantasyZone",
    date: "Feb 2026",
    description:
      "Full-stack fantasy hockey platform with live roster management, NHL API data pipelines, and dashboards for draft prep and in-season decisions. Deployed on Render with separate frontend and backend services.",
    href: "https://github.com/bryan-hans/FantasyZone",
    tags: ["React", "TypeScript", "FastAPI", "MongoDB"],
    accent: "#555555",
  },
  {
    title: "NHL Game Outcome Prediction",
    date: "Jan 2026",
    description:
      "Machine learning pipeline that predicts NHL game outcomes from multi-season historical data. Feature engineering with time-aware splits to prevent leakage; Random Forest models evaluated with accuracy and log-loss.",
    href: "https://github.com/bryan-hans/NHL-Prediction-Model",
    tags: ["Python", "Pandas", "Scikit-learn"],
    accent: "#999999",
  },
];

export const skillGroups = [
  {
    title: "Languages",
    items: ["Python", "JavaScript", "HTML/CSS", "C/C++", "Java"],
  },
  {
    title: "Frameworks",
    items: ["React", "Node.js", "Express", "FastAPI"],
  },
  {
    title: "Tools",
    items: ["Git", "MongoDB", "Docker", "VS Code", "Render"],
  },
  {
    title: "Libraries",
    items: ["Pandas", "NumPy", "Matplotlib", "Scikit-learn"],
  },
];

export const email = "bryanhan@cmail.carleton.ca";
