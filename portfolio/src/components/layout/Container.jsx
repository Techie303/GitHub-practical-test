import { cn } from '../../utils/cn';
import './Container.css';

export function Container({
  as: Component = 'div',
  size = 'default',
  className,
  children,
  ...props
}) {
  return (
    <Component
      className={cn(
        'container',
        size === 'narrow' && 'container--narrow',
        size === 'wide' && 'container--wide',
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
