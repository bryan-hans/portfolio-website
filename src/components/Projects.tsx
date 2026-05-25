import { projects } from "../data/content";
import { ProjectCard } from "./ProjectCard";
import { SectionHeading } from "./SectionHeading";

export function Projects() {
  return (
    <section id="projects">
      <div className="container">
        <SectionHeading
          number="02"
          title="Projects"
          intro="Selected work from school and personal builds. Links open in a new tab."
        />
        <div className="project-list">
          {projects.map((project, i) => (
            <ProjectCard key={project.title} project={project} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
