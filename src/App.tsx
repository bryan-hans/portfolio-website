import { motion, useReducedMotion } from "framer-motion";
import { About } from "./components/About";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { ease } from "./components/motion";
import { Projects } from "./components/Projects";
import { ScrollProgress } from "./components/ScrollProgress";
import { Skills } from "./components/Skills";

export default function App() {
  const reduce = useReducedMotion();

  return (
    <>
      <Header />
      <Hero />
      <motion.div
        className="page-content"
        initial={reduce ? false : { opacity: 0, y: 72 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.06 }}
        transition={{ duration: 0.95, ease }}
      >
        <ScrollProgress />
        <main>
          <About />
          <Projects />
          <Skills />
          <Contact />
        </main>
        <Footer />
      </motion.div>
    </>
  );
}
