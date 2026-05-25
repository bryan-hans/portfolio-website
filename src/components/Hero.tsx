import { motion, useReducedMotion } from "framer-motion";
import { HeroVisual } from "./HeroVisual";
import { ease, fadeUp, stagger } from "./motion";
import { ArrowIcon } from "./Icons";

const highlights = ["Full-stack", "Machine learning"];

export function Hero() {
  const reduce = useReducedMotion();

  return (
    <section id="hero" className="hero">
      <div className="hero__canvas" aria-hidden="true">
        {reduce ? (
          <div className="hero__visual-fallback" />
        ) : (
          <HeroVisual />
        )}
      </div>

      <div className="container hero__grid">
        <motion.div
          className="hero__copy"
          initial="hidden"
          animate="visible"
          variants={stagger(0.1)}
        >
          <motion.p className="eyebrow" variants={fadeUp}>
            <span className="status-dot" aria-hidden="true" />
            Computer Science · Carleton University
          </motion.p>

          <motion.h1 variants={fadeUp} transition={{ duration: 0.7, ease }}>
            Building software with a focus on{" "}
            <span className="text-gradient">ML</span> and full-stack work.
          </motion.h1>

          <motion.p className="hero__lead" variants={fadeUp}>
            I&apos;m a third-year CS student in the AI &amp; Machine Learning
            stream. I like shipping real projects — from booking platforms to
            fantasy sports tools and predictive models.
          </motion.p>

          <motion.ul className="hero__tags" variants={fadeUp}>
            {highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </motion.ul>

          <motion.div className="hero__actions" variants={fadeUp}>
            <a className="btn btn-primary btn--light" href="#projects">
              See projects
              <ArrowIcon className="btn-icon" />
            </a>
            <a
              className="btn btn-ghost"
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
            >
              Resume
            </a>
          </motion.div>
        </motion.div>
        <div className="hero__spacer" aria-hidden="true" />
      </div>

      <motion.a
        className="hero__scroll"
        href="#about"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.5 }}
        aria-label="Scroll to about section"
      >
        <span className="hero__scroll-label">About me</span>
        <span className="hero__scroll-arrow" aria-hidden="true" />
      </motion.a>
    </section>
  );
}
