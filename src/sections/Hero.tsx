import { ArrowDown, ArrowUpRight, Braces, Github } from 'lucide-react';
import type { AgentEngine } from '../agents/AgentEngine';
import { AgentToolbar } from '../components/AgentToolbar';
import { AgentName } from '../components/AgentName';
import { BrandMark } from '../components/BrandMark';
import { BuildAction, BuiltIcon, BuiltText, TypeWords } from '../components/Build';
import { CodeEditor } from '../components/CodeEditor';
import type { FightMenuProps } from '../components/FightMenu';
import { Terminal } from '../components/Terminal';
import { github } from '../config/site';

export function Hero({ engine, animateName, fights }: { engine: AgentEngine | null; animateName: boolean; fights: FightMenuProps }) {
  return (
    <section id="top" data-section="hero" className="hero">
      <div className="shell">
        <div className="hero-frame">
          <BuiltIcon className="hero-corner hero-corner--start"><i /></BuiltIcon>
          <BuiltIcon className="hero-corner hero-corner--end"><i /></BuiltIcon>
          <div className="hero-index mono">
            <span className="hero-index-label"><BrandMark id="hero-logo" priority={16} /> <TypeWords>DEVELOPER WORKSPACE</TypeWords></span>
            <TypeWords className="hero-path">~/saba-io</TypeWords>
            <BuiltIcon><Braces size={18} /></BuiltIcon>
          </div>
          <div className="hero-title-wrap">
            <AgentName id="hero-name" className="hero-title" priority={20} active={animateName} />
          </div>
          <div className="hero-intro">
            <div className="hero-identity">
              <BuiltIcon className="hero-bracket">[</BuiltIcon>
              <div>
                <BuiltText as="p" id="hero-role" lines={['Software developer']} priority={13} />
                <BuiltText as="p" id="hero-degree" lines={['B.E. Computer Science & Engineering']} priority={12} />
              </div>
              <BuiltIcon className="hero-bracket">]</BuiltIcon>
            </div>
            <BuiltText id="hero-interest" className="hero-interest"
              lines={['I build interactive software and explore what browsers, GPUs and local models can do.']} priority={10} />
            <div className="hero-links mono">
              <BuildAction href="#work" className="button-accent" label="View projects" priority={15} trailing={<ArrowDown size={15} />} />
              {github && <BuildAction href={github} className="hero-github" aria-label="GitHub profile" leading={<Github size={17} />} trailing={<ArrowUpRight size={13} />} />}
            </div>
          </div>
          <div className="desk">
            <CodeEditor />
            <Terminal />
          </div>
          <div className="hero-bottom">
            <AgentToolbar engine={engine} fights={fights} />
            <BuildAction href="#work" className="hero-scroll mono" label="Scroll to work" trailing={<ArrowDown size={14} />} />
          </div>
        </div>
      </div>
    </section>
  );
}
