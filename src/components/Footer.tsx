import { ArrowUp, Github, Linkedin, SquareArrowOutUpRight } from 'lucide-react';
import { footerColumns, socials, studio } from '../config/site';
import { BuiltIcon, BuiltLink, BuiltText } from './Build';

export function Footer() {
  return (
    <footer className="footer" data-section="footer">
      <div className="shell">
        <div className="footer-grid">
          <div className="footer-identity">
            <BuiltText
              id="footer-wordmark"
              as="div"
              lines={[studio.name]}
              className="footer-wordmark"
              priority={9}
              label="footer / wordmark"
            />
            <BuiltText
              id="footer-tagline"
              as="p"
              lines={['Reliable systems, constructed', 'with care. Rotterdam / SF.']}
              className="footer-tagline"
              priority={6}
              label="footer / tagline"
            />
            <BuiltLink
              id="footer-status"
              lines={['Two project slots open — Q1 2026']}
              href="#contact"
              className="footer-status"
              priority={4}
            />
          </div>

          {footerColumns.map((column) => (
            <div className="footer-column" key={column.id}>
              <BuiltText
                id={column.id}
                as="h4"
                lines={[column.title]}
                className="footer-heading"
                priority={5}
                label={`footer / ${column.title}`}
              />
              <ul>
                {column.links.map((link) => (
                  <li key={link.id}>
                    <BuiltLink
                      id={link.id}
                      lines={[link.label]}
                      href={link.href}
                      className="footer-link"
                      priority={4}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="footer-column">
            <BuiltText
              id="footer-contact-heading"
              as="h4"
              lines={['Contact']}
              className="footer-heading"
              priority={5}
              label="footer / contact heading"
            />
            <ul>
              <li>
                <BuiltLink
                  id="footer-email"
                  lines={[studio.email]}
                  href={`mailto:${studio.email}`}
                  className="footer-link"
                  priority={4}
                />
              </li>
              <li>
                <BuiltText
                  id="footer-phone"
                  as="span"
                  lines={[studio.phone]}
                  className="footer-link"
                  priority={3}
                  label="footer / phone"
                />
              </li>
              <li>
                <BuiltText
                  id="footer-location"
                  as="span"
                  lines={[studio.location]}
                  className="footer-link"
                  priority={3}
                  label="footer / location"
                />
              </li>
            </ul>

            <div className="footer-socials">
              {socials.map((social, index) => (
                <a
                  key={social.id}
                  className="social-link"
                  href={social.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={social.label}
                >
                  <BuiltIcon id={`${social.id}-icon`} priority={3} className="social-icon">
                    {index === 0 ? (
                      <Github size={15} strokeWidth={1.6} />
                    ) : index === 1 ? (
                      <Linkedin size={15} strokeWidth={1.6} />
                    ) : (
                      <SquareArrowOutUpRight size={15} strokeWidth={1.6} />
                    )}
                  </BuiltIcon>
                  <BuiltText
                    id={social.id}
                    as="span"
                    lines={[social.label]}
                    className="social-label"
                    priority={3}
                    label={`footer / ${social.label}`}
                  />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <BuiltText
            id="footer-copyright"
            as="p"
            lines={['© 2026 Super Design Studio. Demonstration site.']}
            className="footer-legal"
            priority={3}
            label="footer / copyright"
          />
          <BuiltText
            id="footer-credit"
            as="p"
            lines={['Built by agents. Directed by humans.']}
            className="footer-credit"
            priority={3}
            label="footer / credit"
          />
          <a className="footer-top" href="#top">
            <BuiltText
              id="footer-top-label"
              as="span"
              lines={['Back to top']}
              className="footer-top-label"
              priority={2}
              label="footer / top"
            />
            <BuiltIcon id="footer-top-icon" priority={2}>
              <ArrowUp size={13} strokeWidth={1.8} />
            </BuiltIcon>
          </a>
        </div>
      </div>
    </footer>
  );
}
