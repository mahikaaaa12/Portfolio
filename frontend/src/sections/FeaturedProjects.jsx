import { featuredProjects, projects } from '../data/projects';
import ProjectCard from '../components/ProjectCard';
import SectionHeading from '../components/SectionHeading';

const BENTO_SPAN_CLASS = {
  trustgraph: 'bento-span-7',
  erflow: 'bento-span-5',
  'agrovision-ai': 'bento-span-5',
  'vogue-vista': 'bento-span-7',
  orbittrip: 'bento-span-6',
  'gigsure-ai': 'bento-span-6',
};

export default function FeaturedProjects() {
  return (
    <section className="page4 section-shell section-surface-secondary" id="projects">
      <SectionHeading
        label="Selected Work & Case Studies"
        title="FEATURED PROJECTS"
        actionText={`View all ${projects.length} Projects →`}
        actionTo="/projects"
        withActionRow
      />

      <div className="bento-grid container">
        {featuredProjects.map((project, index) => (
          <ProjectCard
            key={project.id}
            project={project}
            variant="bento"
            className={BENTO_SPAN_CLASS[project.slug] || 'bento-span-6'}
            delay={index * 0.05}
          />
        ))}
      </div>
    </section>
  );
}
