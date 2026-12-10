import { Cpu, Layers, Shield } from 'lucide-react';
import { BuiltIcon, BuiltText } from './Build';

const CARDS = [
  {
    id: 'sys-1',
    tag: 'SYSTEM_01',
    title: 'ARCHITECTURE',
    subtext: 'Deterministic state machines and fault-tolerant core pipelines.',
    Icon: Cpu,
  },
  {
    id: 'sys-2',
    tag: 'SYSTEM_02',
    title: 'INTERFACES',
    subtext: 'Sub-millisecond canvas rendering with zero layout shift.',
    Icon: Layers,
  },
  {
    id: 'sys-3',
    tag: 'SYSTEM_03',
    title: 'SECURITY',
    subtext: 'Zero-trust boundaries with verifiable runtime invariants.',
    Icon: Shield,
  },
];

export function SystemGrid() {
  return (
    <section
      aria-label="Core systems"
      data-section="systems"
      className="w-full grid grid-cols-1 md:grid-cols-3 border-b-[0.5px] border-white/25 bg-black text-white"
    >
      {CARDS.map(({ id, tag, title, subtext, Icon }, index) => (
        <div
          key={tag}
          className={`group relative h-[400px] p-8 flex flex-col justify-between transition-colors duration-200 hover:bg-[#FFFFFF05] border-white/25 ${
            index < CARDS.length - 1 ? 'border-b-[0.5px] md:border-b-0 md:border-r-[0.5px]' : ''
          }`}
        >
          {/* Top-left: Mono-spaced tag */}
          <BuiltText
            id={`${id}-tag`}
            as="span"
            lines={[tag]}
            priority={8}
            label={tag}
            className="text-xs tracking-widest uppercase text-white/60"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          />

          {/* Center: Large icon with 20% opacity, 100% on hover */}
          <BuiltIcon id={`${id}-icon`} priority={7} className="flex items-center justify-center">
            <Icon
              className="w-20 h-20 text-white opacity-20 group-hover:opacity-100 transition-opacity duration-200"
              strokeWidth={1}
            />
          </BuiltIcon>

          {/* Bottom-left: Title in Inter Tight 900 (24px) and subtext in Inter 400 (14px, 40% opacity) */}
          <div className="flex flex-col gap-2">
            <BuiltText
              id={`${id}-title`}
              as="h3"
              lines={[title]}
              priority={7}
              label={title}
              className="text-white uppercase leading-none tracking-tight"
              style={{
                fontFamily: "'Inter Tight', sans-serif",
                fontWeight: 900,
                fontSize: '24px',
              }}
            />
            <BuiltText
              id={`${id}-subtext`}
              as="p"
              lines={[subtext]}
              priority={6}
              label={`${title} description`}
              className="text-white/40 leading-snug"
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 400,
                fontSize: '14px',
              }}
            />
          </div>
        </div>
      ))}
    </section>
  );
}
