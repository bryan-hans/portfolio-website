import { motion, useReducedMotion } from "framer-motion";
import { defaultViewport, motionVariants } from "./motion";

export function Footer() {
  const year = new Date().getFullYear();
  const reduce = useReducedMotion();
  const v = motionVariants(reduce);

  return (
    <motion.footer
      className="site-footer"
      initial={reduce ? false : "hidden"}
      whileInView="visible"
      viewport={defaultViewport}
      variants={v.enterLite}
    >
      <div className="container">
        <p>© {year} Bryan Han</p>
      </div>
    </motion.footer>
  );
}
