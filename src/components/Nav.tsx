import { Github, RotateCcw, Twitter } from 'lucide-react';
import { studio } from '../config/site';

export function Nav() {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 w-full h-[72px] bg-black/80 backdrop-blur-md border-b-[0.5px] border-white/20"
      data-section="nav"
    >
      <div className="w-full h-full px-6 md:px-10 flex items-center justify-between">
        {/* Left side: Brand name in Inter Tight 900 uppercase + 6px white dot + JetBrains Mono versioning tag */}
        <a href="#top" className="flex items-center gap-3 no-underline">
          <span
            className="text-white text-lg tracking-tight uppercase font-black"
            style={{ fontFamily: "'Inter Tight', sans-serif", fontWeight: 900 }}
          >
            {studio.name}
          </span>
          <span className="w-[6px] h-[6px] rounded-full bg-white inline-block shrink-0" />
          <span
            className="text-white/70 text-xs tracking-wider uppercase"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            BETA_V.01
          </span>
        </a>

        {/* Right side: Social icons in 40px circular hairline containers + pill-shaped GET ACCESS button */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Replay animation"
            onClick={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              (window as unknown as { __haloEngine?: { replay: () => void } }).__haloEngine?.replay();
            }}
            className="w-[40px] h-[40px] rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:text-white hover:border-white/50 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="w-[40px] h-[40px] rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:text-white hover:border-white/50 transition-colors"
          >
            <Github className="w-4 h-4" />
          </a>
          <a
            href="https://x.com"
            target="_blank"
            rel="noreferrer"
            aria-label="X"
            className="w-[40px] h-[40px] rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:text-white hover:border-white/50 transition-colors"
          >
            <Twitter className="w-4 h-4" />
          </a>
          <a
            href="#contact"
            className="h-[40px] px-5 rounded-full bg-white text-black flex items-center justify-center text-[10px] font-bold uppercase tracking-wider hover:bg-white/90 transition-colors no-underline"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            GET ACCESS
          </a>
        </div>
      </div>
    </header>
  );
}
