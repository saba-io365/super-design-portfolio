import { ArrowUpRight, Github } from 'lucide-react';
import { github } from '../config/site';
import { BuildAction, BuiltIcon, BuiltText, TypeWords } from '../components/Build';

export function Contact() {
  return (
    <section id="contact" data-section="contact" className="contact-section">
      <div className="shell">
        <div className="section-index mono"><TypeWords>04 / CONTACT</TypeWords><BuiltIcon><Github size={17} /></BuiltIcon></div>
        <div className="contact-title">
          <BuiltText id="contact-title" as="h2" lines={['Find me on', 'GitHub.']} priority={10} />
          {github && <BuildAction href={github} className="contact-arrow" aria-label="Visit GitHub profile" leading={<ArrowUpRight strokeWidth={1.1} />} />}
        </div>
        {github && <BuildAction href={github} className="contact-handle mono" label="GitHub profile" trailing={<ArrowUpRight size={15} />} />}
      </div>
    </section>
  );
}
