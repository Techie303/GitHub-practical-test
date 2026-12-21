import {
  Badge,
  Card,
  CardBody,
  CardDescription,
  CardHeader,
  CardTitle,
  Section,
  SectionHeading,
} from '../components';
import { skillCategories } from '../data/skills';
import './Skills.css';

export function Skills() {
  return (
    <Section id="skills" surface bordered>
      <SectionHeading
        eyebrow="Skills"
        title="Technical Skills"
        description="Core programming languages, web technologies, databases, and tools I use to build and deploy practical applications."
      />

      <div className="skills__grid">
        {skillCategories.map((category) => (
          <Card key={category.id} interactive={category.items.length > 0}>
            <CardHeader>
              <CardTitle>{category.title}</CardTitle>
              <CardDescription>{category.description}</CardDescription>
            </CardHeader>

            <CardBody>
              {category.items.length > 0 ? (
                <ul className="skills__list" aria-label={category.title}>
                  {category.items.map((skill) => (
                    <li key={skill}>
                      <Badge variant="neutral">{skill}</Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="skills__empty">
                  Verified skills will be listed here.
                </p>
              )}
            </CardBody>
          </Card>
        ))}
      </div>
    </Section>
  );
}
