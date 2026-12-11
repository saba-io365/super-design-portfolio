import { useContext, useEffect, useRef } from 'react';
import { ConstructionContext } from '../hooks/useBuildTarget';
import { isReducedMotion } from '../utils/dom';
import { random } from '../utils/random';
import { BuiltText } from './Build';

const NAME_PARTS = ['SABA', 'REESH', ' M'];
const NAME = NAME_PARTS.join('');

export function AgentName({ id, className, priority, active = true }: {
  id: string;
  className: string;
  priority: number;
  active?: boolean;
}) {
  const engine = useContext(ConstructionContext);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!engine || !heading.current || !active || isReducedMotion() || typeof IntersectionObserver === 'undefined') return;
    const segments = NAME_PARTS.map((_, index) => ({ id: `${id}-${index}`, timer: 0, fromLeft: Math.random() < 0.5 }));
    function queueEdit(segment: typeof segments[number], delay: number) {
      segment.timer = window.setTimeout(() => {
        if (isReducedMotion()) return;
        const edited = !document.hidden && engine?.retypeText(segment.id, segment.fromLeft);
        if (edited) segment.fromLeft = !segment.fromLeft;
        queueEdit(segment, document.hidden ? 4000 : edited ? random(1900, 3550) : random(490, 950));
      }, delay);
    }
    const clear = () => segments.forEach(({ timer }) => window.clearTimeout(timer));
    const observer = new IntersectionObserver(([entry]) => {
      clear();
      if (entry?.isIntersecting) segments.forEach((segment, index) => queueEdit(segment, random(1450, 2490) + index * 290));
    });
    observer.observe(heading.current);
    return () => { observer.disconnect(); clear(); };
  }, [active, engine, id]);

  return (
    <h1 ref={heading} className={className} aria-label={NAME}>
      <span className="agent-name-parts" aria-hidden="true">
        {NAME_PARTS.map((part, index) => (
          <BuiltText key={part} as="span" id={`${id}-${index}`} lines={[part]} priority={priority - index}
            durationMs={700 + part.length * 90} label={`Nameplate / ${part.trim()}`} enterFromEdge />
        ))}
      </span>
    </h1>
  );
}
