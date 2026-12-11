import { ArrowUpRight } from 'lucide-react';
import { capabilities } from '../config/site';
import { BuiltIcon, BuiltText } from '../components/Build';
import { ArchDiagram } from '../components/ArchDiagram';

export function Expertise() {
  return (
    <section id="expertise" className="section expertise" data-section="expertise">
      <div className="shell">
        <div className="section-head">
          <BuiltText
            id="expertise-eyebrow"
            as="div"
            lines={['02 / Expertise']}
            className="eyebrow"
            priority={10}
            label="expertise / eyebrow"
          />
          <div className="expertise-head-grid">
            <BuiltText
              id="expertise-title"
              as="h2"
              lines={['What I like', 'to build.']}
              className="display"
              priority={10}
              label="expertise / headline"
            />
            <div className="expertise-lede">
              <BuiltText
                id="expertise-lede"
                as="p"
                lines={[
                  'I work on personal projects across software and the web.',
                  'I am also exploring how local AI agents can use tools.',
                ]}
                className="body-copy"
                priority={9}
                label="expertise / lede"
              />
              <BuiltText
                id="expertise-index"
                as="p"
                lines={['Software / AI / Tools / Interfaces']}
                className="mono-note"
                priority={5}
                label="expertise / index"
              />
            </div>
          </div>
        </div>

        <div className="capabilities">
          {capabilities.map((capability) => (
            <article className="capability-row" key={capability.id}>
              <BuiltText
                id={`${capability.id}-index`}
                as="span"
                lines={[capability.index]}
                className="cap-index"
                priority={4}
                label={`${capability.id} / index`}
              />
              <div className="cap-main">
                <BuiltText
                  id={`${capability.id}-title`}
                  as="h3"
                  lines={[capability.title]}
                  className="cap-title"
                  priority={9}
                  label={`${capability.id} / title`}
                />
                <BuiltText
                  id={`${capability.id}-desc`}
                  as="p"
                  lines={[capability.description]}
                  className="cap-desc"
                  priority={7}
                  label={`${capability.id} / description`}
                />
              </div>
              <div className="cap-side">
                <BuiltText
                  id={`${capability.id}-tags`}
                  as="span"
                  lines={[capability.tags.join(' · ')]}
                  className="cap-tags"
                  priority={3}
                  label={`${capability.id} / tags`}
                />
                <BuiltIcon id={`${capability.id}-arrow`} priority={4} className="cap-arrow">
                  <ArrowUpRight size={18} strokeWidth={1.5} />
                </BuiltIcon>
              </div>
            </article>
          ))}
        </div>

        <div className="arch-panel">
          <div className="arch-copy">
            <BuiltText
              id="arch-eyebrow"
              as="div"
              lines={['Agent architecture concept']}
              className="eyebrow"
              priority={8}
              label="arch / eyebrow"
            />
            <BuiltText
              id="arch-title"
              as="h3"
              lines={['How an agent', 'could work.']}
              className="arch-title"
              priority={8}
              label="arch / title"
            />
            <BuiltText
              id="arch-desc"
              as="p"
              lines={[
                'An exploratory design for an agent that takes a request,',
                'plans an action and uses tools to complete it.',
              ]}
              className="body-copy"
              priority={7}
              label="arch / description"
            />
            <ul className="arch-facts">
              <li>
                <BuiltText
                  id="arch-fact-1"
                  as="span"
                  lines={['Local inference']}
                  priority={3}
                  label="arch / fact 1"
                />
              </li>
              <li>
                <BuiltText
                  id="arch-fact-2"
                  as="span"
                  lines={['Tool execution']}
                  priority={3}
                  label="arch / fact 2"
                />
              </li>
              <li>
                <BuiltText
                  id="arch-fact-3"
                  as="span"
                  lines={['Memory and feedback']}
                  priority={3}
                  label="arch / fact 3"
                />
              </li>
            </ul>
          </div>
          <ArchDiagram />
        </div>
      </div>
    </section>
  );
}
