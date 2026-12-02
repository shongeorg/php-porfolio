import type { Project } from "@portfolio/contracts";
import { formatDate } from "@portfolio/utils";
import { Icon } from "./icon";

export type ProjectCardProps = {
  project: Project;
};

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article className="project-card">
      <a className="project-card__media" href={`/projects/${project.slug}`} tabIndex={-1} aria-hidden="true">
        {project.image ? (
          <img src={project.image} alt="" loading="lazy" width={640} height={360} />
        ) : (
          <span className="project-card__initial" aria-hidden="true">
            {project.title.slice(0, 1).toUpperCase()}
          </span>
        )}
      </a>
      <div className="project-card__body">
        <div className="project-card__meta">
          {project.featured ? (
            <span className="badge badge--accent">
              <Icon name="star" /> Вибірковий
            </span>
          ) : null}
          <time dateTime={project.created_at}>{formatDate(project.created_at)}</time>
        </div>
        <h3 className="project-card__title">
          <a href={`/projects/${project.slug}`}>{project.title}</a>
        </h3>
        <p className="project-card__text">{project.description}</p>
        {project.tags.length ? (
          <ul className="tag-list" aria-label="Технології">
            {project.tags.slice(0, 4).map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}
