import { motion, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useRef, type CSSProperties, type PointerEvent } from "react";
import { projects } from "../data/content";
import { defaultViewport, springSnappy } from "./motion";
import { ArrowIcon } from "./Icons";

type Project = (typeof projects)[number];

type Props = {
  project: Project;
  index: number;
};

export function ProjectCard({ project, index }: Props) {
  const reduce = useReducedMotion();
  const cardRef = useRef<HTMLElement>(null);
  const rotateX = useSpring(0, { stiffness: 260, damping: 22 });
  const rotateY = useSpring(0, { stiffness: 260, damping: 22 });
  const glareX = useTransform(rotateY, [-8, 8], ["0%", "100%"]);
  const glareY = useTransform(rotateX, [-8, 8], ["0%", "100%"]);
  const fromX = index % 2 === 0 ? -36 : 36;

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (reduce || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    rotateY.set(x * 10);
    rotateX.set(-y * 10);
  };

  const onLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.article
      ref={cardRef}
      className="project-card"
      style={
        {
          "--card-accent": project.accent,
          rotateX: reduce ? 0 : rotateX,
          rotateY: reduce ? 0 : rotateY,
          transformPerspective: 900,
        } as CSSProperties
      }
      initial={
        reduce
          ? false
          : {
              opacity: 0,
              y: 64,
              x: fromX,
              scale: 0.94,
              filter: "blur(12px)",
            }
      }
      whileInView={
        reduce
          ? undefined
          : {
              opacity: 1,
              y: 0,
              x: 0,
              scale: 1,
              filter: "blur(0px)",
            }
      }
      viewport={defaultViewport}
      transition={{
        ...springSnappy,
        delay: index * 0.14,
      }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {!reduce && (
        <motion.div
          className="project-card__glare"
          style={{
            background: `radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.35), transparent 55%)`,
          }}
          aria-hidden="true"
        />
      )}

      <span className="project-index" aria-hidden="true">
        {String(index + 1).padStart(2, "0")}
      </span>

      <header>
        <h3>{project.title}</h3>
        <span className="project-date">{project.date}</span>
      </header>

      <p>{project.description}</p>

      <a
        className="project-link"
        href={project.href}
        target="_blank"
        rel="noopener noreferrer"
      >
        View on GitHub
        <ArrowIcon className="project-link-icon" />
      </a>

      <div className="tags">
        {project.tags.map((tag) => (
          <span key={tag} className="tag">
            {tag}
          </span>
        ))}
      </div>
    </motion.article>
  );
}
