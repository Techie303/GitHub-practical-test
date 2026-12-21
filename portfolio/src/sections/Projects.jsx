import { ProjectCard, Section, SectionHeading } from '../components';
import { projects } from '../data/projects';
import './Projects.css';

export function Projects() {
  return (
    <Section id="projects" bordered>
      <SectionHeading
        eyebrow="Projects"
        title="Selected Work"
        description="Practical applications built to strengthen engineering fundamentals and solve everyday problems."
      />

      <div className="projects__grid">
        {projects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            className={project.featured ? 'projects__featured' : undefined}
          />
        ))}
      </div>
    </Section>
  );
}
