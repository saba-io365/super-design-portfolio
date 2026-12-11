import { ArrowUpRight } from 'lucide-react';
import { projects } from '../config/site';
import { BuiltIcon, BuiltText } from '../components/Build';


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
              lines={['From ideas', 'to software.']}
              className="display"
              priority={10}
              label="work / headline"
            />
            <div className="work-lede">
              <BuiltText
                id="work-disclaimer"
                as="p"
                lines={[
                  'A selection of my personal projects.',
                  'Explore the live builds and source code.',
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

                <a className="project-note" href={project.repo} target="_blank" rel="noreferrer">
                  <BuiltIcon id={`${project.id}-note-icon`} priority={3} className="project-note-icon">
                    <ArrowUpRight size={14} strokeWidth={1.6} />
                  </BuiltIcon>
                  <BuiltText
                    id={`${project.id}-note`}
                    as="p"
                    lines={['View source on GitHub']}
                    className="project-note-text"
                    priority={3}
                    label={`${project.id} / note`}
                  />
                </a>
              </div>

              <div className="project-visual">
                <div className="arch-frame" style={{padding:'24px', minHeight:'260px', display:'flex', flexDirection:'column', justifyContent:'space-between'}}>
                  <BuiltText id={`${project.id}-preview-label`} lines={['Live project']} className="mono-note" />
                  <BuiltIcon id={`${project.id}-preview-icon`} className="cap-arrow"><ArrowUpRight size={64} strokeWidth={1} /></BuiltIcon>
                  <a href={project.href} target="_blank" rel="noreferrer"><BuiltText id={`${project.id}-preview-link`} lines={['Open live demo ↗']} className="project-title" /></a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
