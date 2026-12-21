import { cn } from '../../utils/cn';
import { Container } from './Container';
import './Section.css';

export function Section({
  id,
  size = 'default',
  spacing = 'default',
  surface = false,
  bordered = false,
  className,
  containerClassName,
  children,
  ...props
}) {
  return (
    <section
      id={id}
      className={cn(
        'section',
        spacing === 'compact' && 'section--compact',
        surface && 'section--surface',
        bordered && 'section--bordered',
        className
      )}
      {...props}
    >
      <Container size={size} className={containerClassName}>
        {children}
      </Container>
    </section>
  );
}
