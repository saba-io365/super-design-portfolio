import { BuiltText } from '../components/Build';

export function Hero() {
  const cells = [
    { id: 'hero-cell-1', text: 'SU', align: 'items-end justify-start', border: 'border-r-[0.5px] border-b-[0.5px]' },
    { id: 'hero-cell-2', text: 'PER', align: 'items-end justify-start', border: 'border-b-[0.5px]' },
    { id: 'hero-cell-3', text: 'DE', align: 'items-start justify-start', border: 'border-r-[0.5px]' },
    { id: 'hero-cell-4', text: 'SIGN', align: 'items-start justify-start', border: '' },
  ];

  return (
    <section
      id="top"
      data-section="hero"
      className="w-full h-[calc(100vh-72px)] mt-[72px] grid grid-cols-2 grid-rows-2 bg-black text-white overflow-hidden"
    >
      {cells.map((cell, index) => (
        <div
          key={cell.id}
          className={`relative flex ${cell.align} overflow-hidden border-white/25 ${cell.border} p-4 md:p-8`}
        >
          <BuiltText
            id={cell.id}
            as="span"
            lines={[cell.text]}
            priority={10 - index}
            label={cell.text}
            className="block uppercase leading-[0.82] tracking-[-0.04em] select-none"
            style={{
              fontFamily: "'Inter Tight', sans-serif",
              fontWeight: 900,
              fontSize: 'clamp(5rem, 18vw, 24vw)',
            }}
          />
        </div>
      ))}
    </section>
  );
}
