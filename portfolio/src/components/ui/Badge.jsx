import { cn } from '../../utils/cn';
import './Badge.css';

export function Badge({
  variant = 'neutral',
  className,
  children,
  ...props
}) {
  return (
    <span className={cn('badge', `badge--${variant}`, className)} {...props}>
      {children}
    </span>
  );
}
