import { useEffect, useRef, useState } from 'react';
import { Github, RotateCcw } from 'lucide-react';
import type { AgentEngine } from '../agents/AgentEngine';
import { github, navItems } from '../config/site';
import { BrandMark } from './BrandMark';
import { BuildAction, BuiltIcon, BuiltText } from './Build';
import { FightControls, type FightMenuProps } from './FightMenu';

export function Nav({ engine, fights }: { engine: AgentEngine | null; fights: FightMenuProps }) {
  const [open, setOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuToggle = useRef<HTMLDivElement>(null);

  useEffect(() => engine?.subscribe((snapshot) => setPaused(snapshot.paused)), [engine]);

  useEffect(() => {
    if (!open) return;

    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false);
    }

    function dismissOnEscape(event: KeyboardEvent) {
      if (event.defaultPrevented || event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
      event.preventDefault();
      setOpen(false);
      menuToggle.current?.querySelector('button')?.focus();
    }

    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('keydown', dismissOnEscape);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('keydown', dismissOnEscape);
    };
  }, [open]);

  return (
    <header ref={header} className="site-nav" data-section="nav" data-construction-paused={paused || undefined}>
      <div className="nav-inner">
        <a href="#top" className="nav-brand" aria-label="Sabareesh M, home" onClick={() => setOpen(false)}>
          <BrandMark id="nav-logo" priority={30} />
          <span className="nav-identity">
            <BuiltText as="span" id="nav-name" className="nav-name" lines={['SABAREESH M']} priority={29} />
            <BuiltText as="span" id="nav-role" className="nav-role" lines={['Developer / CSE']} priority={25} />
          </span>
        </a>
        <div className="nav-controls">
          {github && <BuildAction className="icon-button" href={github} aria-label="GitHub profile" title="GitHub profile"
            priority={22} leading={<Github size={20} />} />}
          <BuildAction className="icon-button" priority={22} aria-label="Replay construction from the top" title="Replay construction from the top"
            leading={<RotateCcw size={19} />} onClick={() => { setOpen(false); engine?.replay({ fromTop: true }); }} />
          <div ref={menuToggle}>
            <BuildAction className="icon-button nav-menu-toggle" priority={24} aria-label="Navigation menu" title="Navigation menu"
              aria-controls="portfolio-menu" aria-expanded={open} onClick={() => setOpen((current) => !current)}
              leading={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M3 8h18M3 16h18" /></svg>} />
          </div>
        </div>
        <BuiltIcon id="nav-spectrum" className="nav-spectrum" priority={20} />
      </div>
      <div id="portfolio-menu" className="nav-panel" hidden={!open}>
        <nav className="nav-links" aria-label="Main navigation">
          {navItems.map(({ id, label, href }) => (
            <BuildAction key={id} href={href} label={label} priority={20} onClick={() => setOpen(false)} />
          ))}
          <BuildAction href="#contact" label="Contact" priority={20} onClick={() => setOpen(false)} />
        </nav>
        <FightControls {...fights} />
      </div>
    </header>
  );
}
