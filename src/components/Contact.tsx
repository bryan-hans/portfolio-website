import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { email, socialLinks } from "../data/content";
import { defaultViewport, motionVariants } from "./motion";
import { SectionHeading } from "./SectionHeading";
import { GitHubIcon, LinkedInIcon } from "./Icons";

export function Contact() {
  const [copied, setCopied] = useState(false);
  const reduce = useReducedMotion();
  const v = motionVariants(reduce);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <section id="contact">
      <div className="container">
        <SectionHeading
          number="04"
          title="Contact"
          intro="Open to internships, collaborations, or just saying hi."
        />

        <motion.div
          className="contact-block"
          initial={reduce ? false : "hidden"}
          whileInView="visible"
          viewport={defaultViewport}
          variants={v.staggerSpring}
          whileHover={reduce ? undefined : { y: -6, scale: 1.01 }}
          transition={{ type: "spring", stiffness: 300, damping: 24 }}
        >
          <motion.p variants={v.enterLite}>
            The fastest way to reach me is email. You can also find me on GitHub
            and LinkedIn.
          </motion.p>

          <motion.div className="contact-row" variants={v.pop}>
            <a className="contact-email" href={`mailto:${email}`}>
              {email}
            </a>
            <button
              type="button"
              className="btn btn-secondary copy-btn"
              onClick={copyEmail}
            >
              {copied ? "Copied!" : "Copy email"}
            </button>
          </motion.div>

          <motion.div className="contact-social" variants={v.stagger}>
            {socialLinks.map((link) => (
              <motion.a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                variants={v.pop}
                whileHover={reduce ? undefined : { y: -3, scale: 1.04 }}
              >
                {link.icon === "github" ? <GitHubIcon /> : <LinkedInIcon />}
                {link.label}
              </motion.a>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
