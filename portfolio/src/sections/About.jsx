import { Button, Card, Section, SectionHeading } from '../components';
import { siteConfig } from '../config/siteConfig';
import './About.css';

export function About() {
  return (
    <Section id="about" bordered>
      <SectionHeading
        eyebrow="About"
        title="Focused on Practical Engineering"
        description="Computer Science and IT undergraduate building strong fundamentals through coursework and hands-on web development."
      />

      <div className="about__grid">
        <div className="about__prose">
          <p>
            I am a Second Year B.Tech student in Computer Science &amp; IT at
            Ajeenkya D. Y. Patil University in Pune, with foundational knowledge
            of Java, Python, C++, HTML, CSS, JavaScript, SQL, and REST APIs.
          </p>
          <p>
            I enjoy turning ideas into practical web applications—breaking
            problems down into clear steps, writing readable code, and refining
            features as I learn. Building and deploying projects like the
            LedgerLeaf Expense Tracker has helped me connect core concepts with
            real-world full-stack workflows.
          </p>
          <p>
            My goal is to begin my software development career through an
            internship where I can apply my programming knowledge, learn
            industry-standard practices, collaborate with experienced
            developers, and continuously improve my technical abilities.
          </p>
        </div>

        <Card>
          <dl className="about__summary-list">
            <div className="about__summary-item">
              <dt className="about__summary-label">Name</dt>
              <dd className="about__summary-value">{siteConfig.name}</dd>
            </div>
            <div className="about__summary-item">
              <dt className="about__summary-label">Education</dt>
              <dd className="about__summary-value">
                B.Tech — Computer Science &amp; IT (2025–2029)
              </dd>
            </div>
            <div className="about__summary-item">
              <dt className="about__summary-label">Target Role</dt>
              <dd className="about__summary-value">{siteConfig.targetRole}</dd>
            </div>
            <div className="about__summary-item">
              <dt className="about__summary-label">Location</dt>
              <dd className="about__summary-value">{siteConfig.location}</dd>
            </div>
          </dl>

          <Button
            as="a"
            href={siteConfig.resumeUrl}
            download={siteConfig.resumeFileName}
            variant="secondary"
          >
            Download Resume (PDF)
          </Button>
        </Card>
      </div>
    </Section>
  );
}
