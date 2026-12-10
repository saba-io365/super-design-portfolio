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
              lines={['Have a difficult system', 'to think through?']}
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
                'Send the constraint you cannot design around.',
                'We answer with a plan, a scope and the risks we see.',
              ]}
              className="body-copy body-copy--lg"
              priority={9}
              label="contact / copy"
            />

            <a
              href={`mailto:${studio.email}`}
              className={cn(buttonVariants({ variant: 'light' }), 'build-button', 'build-button--light', 'contact-cta')}
              data-build="button"
              data-id="contact-cta"
              data-priority={9}
              data-label="contact cta"
            >
              <span className="build-button-surface" aria-hidden="true" />
              <span className="build-button-content">
                Start a conversation
                <ArrowUpRight size={22} strokeWidth={1.8} aria-hidden="true" />
              </span>
            </a>

            <BuiltText
              id="contact-email"
              as="p"
              lines={[`Or write directly — ${studio.email}`]}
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
                  lines={['Response within two working days']}
                  className="meta-line meta-line--dim"
                  priority={4}
                  label="contact / response"
                />
              </div>
              <BuiltText
                id="contact-ref"
                as="span"
                lines={['REF / 2026-Q1']}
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
