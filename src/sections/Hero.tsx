import { BuiltText } from '../components/Build';

export function Hero() {
  return (
    <section
      id="top"
      data-section="hero"
      className="relative w-full min-h-[calc(100svh-72px)] mt-[72px] flex flex-col justify-center bg-black text-white overflow-hidden px-4 md:px-10"
    >
      <BuiltText
        id="hero-cell-1"
        as="h1"
        lines={['SABAREESH M']}
        priority={10}
        label="Sabareesh M"
        className="block uppercase select-none whitespace-nowrap"
        style={{
          fontFamily: "'Inter Tight', sans-serif",
          fontWeight: 900,
          fontSize: 'clamp(1.5rem, 12vw, 15rem)',
          lineHeight: 0.95,
          letterSpacing: '-0.055em',
        }}
      />

      <BuiltText
        id="hero-description"
        as="p"
        lines={['Developer and computer science student.']}
        priority={8}
        label="Introduction"
        className="mt-6 text-white/70 text-base md:text-xl"
      />
    </section>
  );
}
