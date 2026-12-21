import { cn } from '../../utils/cn';
import './Button.css';

export function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  type = 'button',
  className,
  children,
  ...props
}) {
  const elementProps = Component === 'button' ? { type, ...props } : props;

  return (
    <Component
      className={cn(
        'btn',
        `btn--${variant}`,
        size !== 'md' && `btn--${size}`,
        className
      )}
      {...elementProps}
    >
      {children}
    </Component>
  );
}
