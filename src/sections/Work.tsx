import { ArrowUpRight } from 'lucide-react';
import { projects } from '../config/site';
import { BuiltIcon, BuiltText } from '../components/Build';
import { IgnitronPreview, ShipRadarPreview } from '../components/ProjectPreviews';

export function Work() {
  return (
    <section id="work" className="section work" data-section="work">
      <div className="shell">
        <div className="section-head">
          <BuiltText
            id="work-eyebrow"
            as="div"
            lines={['04 / Selected work']}
            className="eyebrow"
            priority={10}
            label="work / eyebrow"
          />
          <div className="work-head-grid">
            <BuiltText
              id="work-title"
              as="h2"
              lines={['Proof lives in', 'what we run.']}
              className="display"
              priority={10}
              label="work / headline"
            />
            <div className="work-lede">
              <BuiltText
                id="work-disclaimer"
                as="p"
                lines={[
                  'Demonstration projects. These are concept builds made for this site —',
                  'not client engagements or professional case studies.',
                ]}
                className="notice-copy"
                priority={10}
                label="work / disclaimer"
              />
            </div>
          </div>
        </div>

        <div className="project-list">
          {projects.map((project, index) => (
            <article
              className={`project project--${project.layout}`}
              key={project.id}
              aria-labelledby={`${project.id}-title`}
            >
              <div className="project-copy">
                <div className="project-top">
                  <BuiltText
                    id={`${project.id}-kicker`}
                    as="span"
                    lines={[project.kicker]}
                    className="project-kicker"
                    priority={7}
                    label={`${project.id} / kicker`}
                  />
                  <BuiltText
                    id={`${project.id}-number`}
                    as="span"
                    lines={[String(index + 1).padStart(2, '0')]}
                    className="project-number"
                    priority={4}
                    label={`${project.id} / index`}
                  />
                </div>

                <BuiltText
                  id={`${project.id}-title`}
                  as="h3"
                  className="project-title"
                  lines={[project.name]}
                  priority={9}
                  label={`${project.id} / title`}
                />

                <BuiltText
                  id={`${project.id}-summary`}
                  as="p"
                  lines={[project.summary]}
                  className="project-summary"
                  priority={8}
                  label={`${project.id} / summary`}
                />

                <dl className="project-meta">
                  {[
                    { term: 'Role', value: project.role, id: `${project.id}-role` },
                    { term: 'Stack', value: project.stack, id: `${project.id}-stack` },
                    { term: 'Year', value: project.year, id: `${project.id}-year` },
                    { term: 'Status', value: project.status, id: `${project.id}-status` },
                  ].map((item) => (
                    <div className="meta-row" key={item.id}>
                      <BuiltText
                        id={`${item.id}-term`}
                        as="dt"
                        lines={[item.term]}
                        className="meta-term"
                        priority={4}
                        label={`${item.id} / term`}
                      />
                      <BuiltText
                        id={`${item.id}-value`}
                        as="dd"
                        lines={[item.value]}
                        className="meta-value"
                        priority={4}
                        label={`${item.id} / value`}
                      />
                    </div>
                  ))}
                </dl>

                <div className="project-metrics">
                  {project.stats.map((metric, metricIndex) => (
                    <BuiltText
                      key={`${project.id}-metric-${metricIndex}`}
                      id={`${project.id}-metric-${metricIndex}`}
                      as="span"
                      lines={[metric]}
                      className="project-metric"
                      priority={3}
                      label={`${project.id} / metric`}
                    />
                  ))}
                </div>

                <div className="project-note">
                  <BuiltIcon id={`${project.id}-note-icon`} priority={3} className="project-note-icon">
                    <ArrowUpRight size={14} strokeWidth={1.6} />
                  </BuiltIcon>
                  <BuiltText
                    id={`${project.id}-note`}
                    as="p"
                    lines={['Concept artefact — full study available on request.']}
                    className="project-note-text"
                    priority={3}
                    label={`${project.id} / note`}
                  />
                </div>
              </div>

              <div className="project-visual">
                {project.id === 'shipradar' ? <ShipRadarPreview /> : <IgnitronPreview />}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
