export function SkipLink({ href = '#main', children = 'Skip to content' }) {
  return (
    <a className="skip-link" href={href}>
      {children}
    </a>
  );
}
