import { cn } from '../../utils/cn';
import './Card.css';

export function Card({
  as: Component = 'div',
  interactive = false,
  compact = false,
  subtle = false,
  className,
  children,
  ...props
}) {
  return (
    <Component
      className={cn(
        'card',
        interactive && 'card--interactive',
        compact && 'card--compact',
        subtle && 'card--subtle',
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}

export function CardHeader({ className, children, ...props }) {
  return (
    <div className={cn('card__header', className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ as: Component = 'h3', className, children, ...props }) {
  return (
    <Component className={cn('card__title', className)} {...props}>
      {children}
    </Component>
  );
}

export function CardDescription({ className, children, ...props }) {
  return (
    <p className={cn('card__description', className)} {...props}>
      {children}
    </p>
  );
}

export function CardBody({ className, children, ...props }) {
  return (
    <div className={cn('card__body', className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ className, children, ...props }) {
  return (
    <div className={cn('card__footer', className)} {...props}>
      {children}
    </div>
  );
}
