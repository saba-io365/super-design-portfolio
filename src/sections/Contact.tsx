import { ArrowUpRight } from 'lucide-react';
import { studio } from '../config/site';
import { BuiltText } from '../components/Build';
import { buttonVariants } from '../components/ui/button';
import { cn } from '../utils/cn';

export function Contact() {
  return (
    <section id="contact" className="section contact" data-section="contact">
      <div className="shell">
        <BuiltText
          id="contact-eyebrow"
          as="div"
          lines={['05 / Contact']}
          className="eyebrow"
          priority={10}
          label="contact / eyebrow"
        />
        <div className="contact-grid">
          <div className="contact-head">
            <BuiltText
              id="contact-title"
              as="h2"
              lines={['Have something', 'in mind?']}
              className="contact-title"
              priority={10}
              label="contact / headline"
            />
          </div>

          <div className="contact-body">
            <BuiltText
              id="contact-copy"
              as="p"
              lines={[
                'I am interested in collaborations and new projects.',
                'You can find my work and reach out on GitHub.',
              ]}
              className="body-copy body-copy--lg"
              priority={9}
              label="contact / copy"
            />

            <a
              href="https://github.com/saba-io"
              className={cn(buttonVariants({ variant: 'light' }), 'build-button', 'build-button--light', 'contact-cta')}
              data-build="button"
              data-id="contact-cta"
              data-priority={9}
              data-label="contact cta"
            >
              <span className="build-button-surface" aria-hidden="true" />
              <span className="build-button-content">
                Find me on GitHub
                <ArrowUpRight size={22} strokeWidth={1.8} aria-hidden="true" />
              </span>
            </a>

            <BuiltText
              id="contact-email"
              as="p"
              lines={['github.com/saba-io']}
              className="contact-email"
              priority={6}
              label="contact / email"
            />

            <div className="contact-meta">
              <div>
                <BuiltText
                  id="contact-location"
                  as="span"
                  lines={[studio.location]}
                  className="meta-line"
                  priority={4}
                  label="contact / location"
                />
                <BuiltText
                  id="contact-response"
                  as="span"
                  lines={['Open to opportunities']}
                  className="meta-line meta-line--dim"
                  priority={4}
                  label="contact / response"
                />
              </div>
              <BuiltText
                id="contact-ref"
                as="span"
                lines={['INDIA / 2026']}
                className="mono-note mono-note--right"
                priority={3}
                label="contact / reference"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
