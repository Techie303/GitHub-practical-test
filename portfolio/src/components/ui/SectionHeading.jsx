import { cn } from '../../utils/cn';
import './SectionHeading.css';

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  as: TitleTag = 'h2',
  className,
}) {
  return (
    <div
      className={cn(
        'section-heading',
        align === 'center' && 'section-heading--center',
        className
      )}
    >
      {eyebrow && <span className="section-heading__eyebrow">{eyebrow}</span>}
      <TitleTag className="section-heading__title">{title}</TitleTag>
      {description && (
        <p className="section-heading__description">{description}</p>
      )}
    </div>
  );
}
