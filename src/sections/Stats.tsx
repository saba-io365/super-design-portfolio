import { stats } from '../config/site';
import { BuiltDivider, BuiltText } from '../components/Build';

export function Stats() {
  return (
    <section className="section stats" data-section="stats" aria-label="Studio statistics">
      <div className="shell">
        <div className="stats-grid">
          {stats.map((stat, index) => (
            <div className="stat-cell" key={stat.id}>
              <BuiltText
                id={`${stat.id}-value`}
                as="div"
                lines={[stat.value]}
                className="stat-value"
                priority={8}
                label={`${stat.id} / value`}
              />
              <BuiltText
                id={`${stat.id}-label`}
                as="p"
                lines={[stat.label]}
                className="stat-label"
                priority={5}
                label={`${stat.id} / label`}
              />
              {index < stats.length - 1 ? (
                <BuiltDivider id={`stat-divider-${index}`} className="stat-divider" />
              ) : null}
            </div>
          ))}
        </div>
        <BuiltText
          id="stats-note"
          as="p"
          lines={['Placeholder figures for this demonstration build.']}
          className="stats-note"
          priority={2}
          label="stats / note"
        />
      </div>
    </section>
  );
}
