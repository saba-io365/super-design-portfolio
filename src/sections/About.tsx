import { BuiltText } from '../components/Build';

const facts = [
  { term: 'Founded', detail: '2019 — independent, self-funded', id: 'about-founded' },
  { term: 'Team', detail: 'Nine senior engineers and designers', id: 'about-team' },
  { term: 'Model', detail: 'Embedded review, fixed scope, no handoff theatre', id: 'about-model' },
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
            lines={['A small senior team,', 'deliberately.']}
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
              'We take on a few systems at a time and stay close to the code. The work is',
              'architecture, delivery and the unglamorous parts that keep production quiet.',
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
