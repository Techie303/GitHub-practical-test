import { Container } from './Container';
import './Footer.css';

export function Footer({ name, designation, navigation = [], socials = {} }) {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <Container>
        <div className="footer__top">
          <div className="footer__brand">
            <span className="footer__name">{name}</span>
            <span className="footer__role">{designation}</span>
          </div>

          {navigation.length > 0 && (
            <nav className="footer__nav" aria-label="Footer navigation">
              {navigation.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="footer__nav-link"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          )}
        </div>

        <div className="footer__bottom">
          <span>
            &copy; {year} {name}. All rights reserved.
          </span>

          {(socials.github || socials.linkedin) && (
            <div className="footer__socials">
              {socials.github && (
                <a
                  className="link"
                  href={socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              )}
              {socials.linkedin && (
                <a
                  className="link"
                  href={socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn
                </a>
              )}
            </div>
          )}
        </div>
      </Container>
    </footer>
  );
}
