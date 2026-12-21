import {
  Badge,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  Section,
  SectionHeading,
} from '../components';
import { educationEntries } from '../data/education';
import './Education.css';

export function Education() {
  return (
    <Section id="education" surface bordered>
      <SectionHeading
        eyebrow="Education"
        title="Academic Background"
        description="Current undergraduate degree and academic timeline."
      />

      <div className="education__timeline">
        {educationEntries.map((entry) => (
          <div key={entry.id} className="education__item">
            <span className="education__marker" aria-hidden="true" />
            <Card>
              <CardHeader>
                <div className="education__header">
                  <CardTitle>{entry.degree}</CardTitle>
                  <Badge variant="outline">{entry.period}</Badge>
                </div>
                <div className="education__meta">
                  <span>{entry.institution}</span>
                  {entry.location && <span>{entry.location}</span>}
                </div>
              </CardHeader>

              <CardBody>
                {entry.highlights.length > 0 ? (
                  <ul className="education__highlights">
                    {entry.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="education__note">
                    Academic details will be updated once verified.
                  </p>
                )}
              </CardBody>
            </Card>
          </div>
        ))}
      </div>
    </Section>
  );
}
