import { Asterisk, GitPullRequest, ScanLine } from 'lucide-react';
import { BuiltIcon, BuiltText, TypeWords } from '../components/Build';

export function About() {
  return (
    <section id="about" data-section="about" className="about-section">
      <div className="shell">
        <div className="section-index mono"><TypeWords>03 / ABOUT</TypeWords><BuiltIcon><ScanLine size={18} /></BuiltIcon></div>
        <div className="about-layout">
          <div className="about-left">
            <BuiltText as="h2" id="about-title" lines={['About me.']} priority={12} />
            <div className="about-portrait" data-build="image" data-id="about-portrait" data-role="designer" data-label="About illustration">
              <img className="reveal-surface" src={`${import.meta.env.BASE_URL}brand/about-illustration.webp`}
                alt="Illustration of a sword-bearing figure overlooking the sea at sunset" width={768} height={768}
                loading="lazy" decoding="async" />
              <BuiltIcon className="portrait-corners"><i /><i /><i /><i /></BuiltIcon>
            </div>
          </div>
          <div className="about-right">
            <BuiltText id="about-intro" className="about-lead" priority={10}
              lines={['I’m Sabareesh, a software developer and B.E. Computer Science and Engineering student.']} />
            <BuiltText id="about-body" className="about-body"
              lines={['I like finding out how things work by building them. That takes me from small C programs and Linux tooling to interfaces you can interact with and graphics you can push around. I’m also exploring local AI and what I can run on my own hardware.']} />
            <div className="about-diff mono" data-build="graphic" data-id="about-notes" data-label="current interests">
              <span><BuiltIcon><GitPullRequest size={15} /></BuiltIcon> <TypeWords>Current interests</TypeWords></span>
              <ul className="graphic-reveal">
                <BuiltText as="li" id="about-local" lines={['+ Local models and inference']} />
                <BuiltText as="li" id="about-graphics" lines={['+ Graphics and interaction in the browser']} />
                <BuiltText as="li" id="about-linux" lines={['+ Linux and development tooling']} />
              </ul>
            </div>
          </div>
          <BuiltIcon className="about-mark"><Asterisk strokeWidth={1} /></BuiltIcon>
        </div>
      </div>
    </section>
  );
}
