import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { navLinks, socialLinks } from "../data/content";
import { useActiveSection } from "../hooks/useActiveSection";
import { useScrolledPastHero } from "../hooks/useScrolledPastHero";
import { ease } from "./motion";
import { GitHubIcon, LinkedInIcon } from "./Icons";

export function Header() {
  const [open, setOpen] = useState(false);
  const active = useActiveSection();
  const pastHero = useScrolledPastHero();
  const reduce = useReducedMotion();
  const close = () => setOpen(false);

  return (
    <motion.header
      className={`site-header ${pastHero ? "site-header--light" : "site-header--dark"}`}
      initial={reduce ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease }}
    >
      <div className="container header-inner">
        <a className="logo" href="#hero" onClick={close}>
          Bryan Han
        </a>

        <nav className="nav-desktop" aria-label="Main">
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className={active === link.id ? "is-active" : ""}
            >
              {link.label}
            </a>
          ))}
          <div className="nav-social">
            {socialLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={link.label}
              >
                {link.icon === "github" ? <GitHubIcon /> : <LinkedInIcon />}
              </a>
            ))}
          </div>
        </nav>

        <button
          className="menu-toggle"
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="nav-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={close}
              aria-hidden="true"
            />
            <motion.nav
              className="nav-mobile"
              initial={{ opacity: 0, x: "100%" }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              aria-label="Main"
            >
              {navLinks.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  className={active === link.id ? "is-active" : ""}
                  onClick={close}
                >
                  {link.label}
                </a>
              ))}
              <div className="nav-social">
                {socialLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label}
                    onClick={close}
                  >
                    {link.icon === "github" ? <GitHubIcon /> : <LinkedInIcon />}
                  </a>
                ))}
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
