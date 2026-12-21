import { Button, Card, Section, SectionHeading } from '../components';
import { siteConfig } from '../config/siteConfig';
import './Contact.css';

export function Contact() {
  return (
    <Section id="contact" bordered>
      <SectionHeading
        eyebrow="Contact"
        title="Get In Touch"
        description="Open to Software Developer Internship opportunities, collaborations, and learning-focused conversations."
      />

      <Card className="contact__card">
        <dl className="contact__details">
          <div className="contact__item">
            <dt className="contact__label">Email</dt>
            <dd className="contact__value">
              <a className="link" href={`mailto:${siteConfig.email}`}>
                {siteConfig.email}
              </a>
            </dd>
          </div>
          <div className="contact__item">
            <dt className="contact__label">Phone</dt>
            <dd className="contact__value">
              <a
                className="link"
                href={`tel:${siteConfig.phone.replace(/\s+/g, '')}`}
              >
                {siteConfig.phone}
              </a>
            </dd>
          </div>
          <div className="contact__item">
            <dt className="contact__label">Location</dt>
            <dd className="contact__value">{siteConfig.location}</dd>
          </div>
        </dl>

        <div className="contact__actions">
          <Button
            as="a"
            href={`mailto:${siteConfig.email}`}
            variant="primary"
            size="lg"
          >
            Send Email
          </Button>
          <Button
            as="a"
            href={siteConfig.resumeUrl}
            download={siteConfig.resumeFileName}
            variant="secondary"
            size="lg"
          >
            Download Resume
          </Button>
          <Button
            as="a"
            href={siteConfig.socials.github}
            target="_blank"
            rel="noopener noreferrer"
            variant="secondary"
            size="lg"
          >
            GitHub
          </Button>
          <Button
            as="a"
            href={siteConfig.socials.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            variant="secondary"
            size="lg"
          >
            LinkedIn
          </Button>
        </div>
      </Card>
    </Section>
  );
}
