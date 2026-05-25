import { motion, useReducedMotion } from "framer-motion";
import { facts } from "../data/content";
import { defaultViewport, motionVariants } from "./motion";
import { SectionHeading } from "./SectionHeading";

export function About() {
  const reduce = useReducedMotion();
  const v = motionVariants(reduce);

  return (
    <section id="about">
      <div className="container">
        <SectionHeading
          number="01"
          title="About"
          intro="A quick snapshot of where I am and what I'm working toward."
        />

        <motion.div
          className="about-grid"
          initial={reduce ? false : "hidden"}
          whileInView="visible"
          viewport={defaultViewport}
          variants={v.staggerSpring}
        >
          <motion.div className="about-copy" variants={v.fromLeft}>
            <p>
              I'm studying Computer Science at Carleton with a focus on
              artificial intelligence and machine learning. Alongside coursework,
              I build full-stack web apps and data-driven projects that solve
              practical problems.
            </p>
            <p>
              I'm especially interested in backend systems, clean UIs, and
              applying ML to real datasets — whether that's scheduling software
              for a local business or predicting NHL game outcomes.
            </p>
          </motion.div>

          <motion.ul className="facts" variants={v.fromRight}>
            {facts.map((fact) => (
              <motion.li
                key={fact.label}
                variants={v.pop}
                whileHover={reduce ? undefined : { x: 4 }}
                transition={{ type: "spring", stiffness: 400, damping: 28 }}
              >
                <span>{fact.label}</span>
                <span>{fact.value}</span>
              </motion.li>
            ))}
          </motion.ul>
        </motion.div>
      </div>
    </section>
  );
}
