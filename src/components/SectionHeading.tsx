import { motion, useReducedMotion } from "framer-motion";
import { defaultViewport, motionVariants } from "./motion";

type Props = {
  title: string;
  intro: string;
  number: string;
};

export function SectionHeading({ title, intro, number }: Props) {
  const reduce = useReducedMotion();
  const v = motionVariants(reduce);

  return (
    <motion.div
      className="section-heading"
      initial={reduce ? false : "hidden"}
      whileInView="visible"
      viewport={defaultViewport}
      variants={v.staggerSpring}
    >
      <motion.span className="section-number" variants={v.enterLite}>
        {number}
      </motion.span>
      <motion.h2 className="section-title" variants={v.enter}>
        {title}
      </motion.h2>
      <motion.div
        className="section-heading__line"
        variants={v.line}
        aria-hidden="true"
      />
      <motion.p className="section-intro" variants={v.enterLite}>
        {intro}
      </motion.p>
    </motion.div>
  );
}
