import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { skillGroups } from "../data/content";
import { defaultViewport, motionVariants } from "./motion";
import { SectionHeading } from "./SectionHeading";

export function Skills() {
  const reduce = useReducedMotion();
  const v = motionVariants(reduce);
  const [activeSkill, setActiveSkill] = useState<string | null>(null);

  return (
    <section id="skills">
      <div className="container">
        <SectionHeading
          number="03"
          title="Skills"
          intro="Technologies I use across projects and coursework."
        />

        <motion.div
          className="skills-grid"
          initial={reduce ? false : "hidden"}
          whileInView="visible"
          viewport={defaultViewport}
          variants={v.staggerSpring}
        >
          {skillGroups.map((group, gi) => (
            <motion.div
              key={group.title}
              className="skill-group"
              variants={gi % 2 === 0 ? v.fromLeft : v.fromRight}
            >
              <motion.h3 variants={v.enterLite}>{group.title}</motion.h3>
              <motion.ul className="skill-pills" variants={v.stagger}>
                {group.items.map((item) => (
                  <motion.li
                    key={item}
                    className={activeSkill === item ? "is-active" : ""}
                    variants={v.pop}
                    onClick={() =>
                      setActiveSkill((prev) => (prev === item ? null : item))
                    }
                    whileHover={reduce ? undefined : { scale: 1.06, y: -2 }}
                    whileTap={reduce ? undefined : { scale: 0.94 }}
                  >
                    {item}
                  </motion.li>
                ))}
              </motion.ul>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
