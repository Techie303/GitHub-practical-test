import { cn } from '../../utils/cn';
import { Badge } from './Badge';
import { Button } from './Button';
import {
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  CardTitle,
} from './Card';
import './ProjectCard.css';

export function ProjectCard({ project, className }) {
  const {
    title,
    subtitle,
    featured = false,
    status,
    image,
    imageAlt,
    summary,
    problem,
    technologies = [],
    features = [],
    liveUrl,
    repoUrl,
  } = project;

  const hasLinks = Boolean(liveUrl || repoUrl);

  return (
    <Card
      as="article"
      interactive={hasLinks}
      className={cn(
        'project-card',
        featured && 'project-card--featured',
        className
      )}
    >
      {image &&
        (liveUrl ? (
          <a
            href={liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="project-card__media"
            aria-label={`Open ${title} live demo`}
          >
            <img
              src={image}
              alt={imageAlt || `${title} application screenshot`}
              className="project-card__image"
              width="1024"
              height="590"
              loading="lazy"
              decoding="async"
            />
          </a>
        ) : (
          <div className="project-card__media">
            <img
              src={image}
              alt={imageAlt || `${title} application screenshot`}
              className="project-card__image"
              width="1024"
              height="590"
              loading="lazy"
              decoding="async"
            />
          </div>
        ))}

      <div className="project-card__content">
        <CardHeader>
          <div className="project-card__top">
            <div className="project-card__heading-group">
              <CardTitle>{title}</CardTitle>
              {subtitle && (
                <span className="project-card__subtitle">{subtitle}</span>
              )}
            </div>
            <div className="project-card__badges">
              {featured && <Badge variant="accent">Featured Project</Badge>}
              {status && <Badge variant="outline">{status}</Badge>}
            </div>
          </div>
        </CardHeader>

        <CardBody className="stack-md">
          <p className="project-card__summary">{summary}</p>

          {(problem || features.length > 0) && (
            <div className="project-card__details-grid">
              {problem && (
                <div className="project-card__block">
                  <h4 className="project-card__label">Problem Solved</h4>
                  <p className="project-card__text">{problem}</p>
                </div>
              )}

              {features.length > 0 && (
                <div className="project-card__block">
                  <h4 className="project-card__label">Key Features</h4>
                  <ul className="project-card__features">
                    {features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {technologies.length > 0 && (
            <div className="project-card__block">
              <h4 className="project-card__label">Technologies</h4>
              <div className="project-card__tech" aria-label="Technologies used">
                {technologies.map((tech) => (
                  <Badge key={tech} variant="neutral">
                    {tech}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardBody>

        {hasLinks && (
          <CardFooter>
            <div className="project-card__actions">
              {liveUrl && (
                <Button
                  as="a"
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="primary"
                >
                  Live Demo
                </Button>
              )}
              {repoUrl && (
                <Button
                  as="a"
                  href={repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="secondary"
                >
                  GitHub
                </Button>
              )}
            </div>
          </CardFooter>
        )}
      </div>
    </Card>
  );
}
