import { BuiltText } from '../components/Build';

const facts = [
  { term: 'Education', detail: 'B.E. Computer Science and Engineering', id: 'about-founded' },
  { term: 'College', detail: 'Dhaanish Ahmed College of Engineering', id: 'about-team' },
  { term: 'Interests', detail: 'AI, software and interactive websites', id: 'about-model' },
];

export function About() {
  return (
    <section id="about" className="section about" data-section="about">
      <div className="shell about-grid">
        <div className="about-head">
          <BuiltText
            id="about-eyebrow"
            as="div"
            lines={['03 / About']}
            className="eyebrow"
            priority={10}
            label="about / eyebrow"
          />
          <BuiltText
            id="about-title"
            as="h2"
            lines={['A little', 'about me.']}
            className="display display--sm"
            priority={10}
            label="about / headline"
          />
        </div>

        <div className="about-body">
          <BuiltText
            id="about-copy"
            as="p"
            lines={[
              'I am a computer science student from Tamil Nadu.',
              'I enjoy experimenting with AI models and building interactive software.',
            ]}
            className="body-copy body-copy--lg"
            priority={9}
            label="about / copy"
          />

          <dl className="about-facts">
            {facts.map((fact) => (
              <div className="about-fact" key={fact.id}>
                <BuiltText
                  id={`${fact.id}-term`}
                  as="dt"
                  lines={[fact.term]}
                  className="fact-term"
                  priority={4}
                  label={`${fact.id} / term`}
                />
                <BuiltText
                  id={`${fact.id}-detail`}
                  as="dd"
                  lines={[fact.detail]}
                  className="fact-detail"
                  priority={4}
                  label={`${fact.id} / detail`}
                />
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
