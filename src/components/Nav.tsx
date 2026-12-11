import { ArrowUpRight, GitBranch, Github, RotateCcw } from 'lucide-react';
import type { AgentEngine } from '../agents/AgentEngine';
import { github, navItems } from '../config/site';
import { BuildAction, BuiltIcon, TypeWords } from './Build';
import { FightMenu, type FightMenuProps } from './FightMenu';

export function Nav({ engine, fights }: { engine: AgentEngine | null; fights: FightMenuProps }) {
  return (
    <header className="site-nav" data-section="nav">
      <div className="nav-inner shell">
        <BuildAction href="#top" className="nav-brand" aria-label="Sabareesh M, home">
          <span className="brand-mark" aria-hidden="true"><TypeWords>S</TypeWords><TypeWords className="brand-accent">.</TypeWords><TypeWords>M</TypeWords></span>
          <span className="brand-path"><TypeWords>saba-io</TypeWords><TypeWords className="brand-accent brand-slash">/</TypeWords><TypeWords>portfolio</TypeWords></span>
        </BuildAction>
        <nav className="nav-links" aria-label="Main navigation">
          {navItems.map(({ id, label, href }) => (
            <BuildAction key={id} href={href} label={label} priority={12} />
          ))}
        </nav>
        <div className="nav-controls">
          <span className="nav-branch"><BuiltIcon><GitBranch size={13} /></BuiltIcon> <TypeWords>main</TypeWords></span>
          <FightMenu {...fights} compact />
          <BuildAction className="icon-button nav-replay" priority={16} aria-label="Replay from the top" title="Replay from the top"
            leading={<RotateCcw size={16} />} onClick={() => engine?.replay({ fromTop: true })} />
          <BuildAction className="icon-button nav-github" href={github} aria-label="GitHub profile" title="GitHub profile" leading={<Github size={17} />} />
          <BuildAction className="nav-contact" href="#contact" label="Contact" priority={12} trailing={<ArrowUpRight size={13} />} />
        </div>
      </div>
    </header>
  );
}
