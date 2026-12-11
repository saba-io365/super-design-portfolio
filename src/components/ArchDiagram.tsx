import { Activity, Braces, Eye, MousePointer2, Type } from 'lucide-react';

import { BuiltIcon, TypeWords } from './Build';

const steps = [
  { label: 'Observe', detail: 'IntersectionObserver', icon: Eye },
  { label: 'Schedule', detail: 'Registry + priority', icon: Braces },
  { label: 'Construct', detail: 'DOM text + caret', icon: Type },
  { label: 'Render', detail: 'Canvas 2D cursors', icon: MousePointer2 },
];

export function ArchDiagram() {
  return (
    <figure className="arch-figure" data-build="graphic" data-id="portfolio-diagram" data-priority="8" data-role="architect" data-label="agent architecture">
      <div className="arch-head mono"><span><BuiltIcon><Activity size={15} /></BuiltIcon> <TypeWords>AgentEngine.ts</TypeWords></span><TypeWords>requestAnimationFrame</TypeWords></div>
      <ol className="arch-track graphic-reveal">
        {steps.map(({ label, detail, icon: Icon }) => (
          <li className="arch-node" key={label}>
            <BuiltIcon><Icon size={24} strokeWidth={1.4} /></BuiltIcon>
            <strong><TypeWords>{label}</TypeWords></strong>
            <TypeWords className="mono">{detail}</TypeWords>
          </li>
        ))}
      </ol>
      <figcaption className="arch-caption mono"><TypeWords>↳ Live caret bounds feed cursor motion</TypeWords><TypeWords>DOM → canvas</TypeWords></figcaption>
    </figure>
  );
}
