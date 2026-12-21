import { Button, Section } from '../components';
import { siteConfig } from '../config/siteConfig';
import './Hero.css';

export function Hero() {
  return (
    <Section id="home" surface className="hero">
      <div className="hero__content">
        <span className="hero__eyebrow">{siteConfig.location}</span>
        <h1 className="hero__title">Hi, I&apos;m {siteConfig.name}.</h1>
        <p className="hero__subtitle">{siteConfig.designation}.</p>
        <p className="hero__intro">
          Interested in building practical applications, solving problems and
          continuously improving through hands-on development.
        </p>

        <div className="hero__actions">
          <Button as="a" href="#projects" variant="primary" size="lg">
            View Projects
          </Button>
          <Button as="a" href="#contact" variant="secondary" size="lg">
            Get In Touch
          </Button>
        </div>

        <div className="hero__meta">
          <span>Open to {siteConfig.targetRole} opportunities</span>
          <span className="hero__separator" aria-hidden="true">
            |
          </span>
          <a
            className="link"
            href={siteConfig.socials.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          <a
            className="link"
            href={siteConfig.socials.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn
          </a>
          <a
            className="link"
            href={siteConfig.resumeUrl}
            download={siteConfig.resumeFileName}
          >
            Resume (PDF)
          </a>
        </div>
      </div>
    </Section>
  );
}
