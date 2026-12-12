import { useEffect, useRef, useState } from 'react';
import { Footer } from './components/Footer';
import type { FightMenuProps } from './components/FightMenu';
import { MAX_FIGHTER_COUNT } from './config/agents';
import { Nav } from './components/Nav';
import { ConstructionContext } from './hooks/useBuildTarget';
import { BuildAction } from './components/Build';
import { WorkspaceIntro } from './components/WorkspaceIntro';
import { useAgentEngine } from './hooks/useAgentEngine';
import { About } from './sections/About';
import { Contact } from './sections/Contact';
import { Expertise } from './sections/Expertise';
import { Hero } from './sections/Hero';
import { Work } from './sections/Work';
import { hasEnteredWorkspace, rememberWorkspaceEntry } from './utils/introSession';
import { isReducedMotion } from './utils/dom';
import { clamp, random } from './utils/random';

type FightArea = 'intro' | 'portfolio';
const DEFAULT_FIGHTER_COUNT = 4;

export default function App() {
  const engine = useAgentEngine();
  const [showIntro, setShowIntro] = useState(() => !hasEnteredWorkspace());
  const [fighterCounts, setFighterCounts] = useState({ intro: DEFAULT_FIGHTER_COUNT, portfolio: 0 });
  const lastFighterCounts = useRef({ intro: DEFAULT_FIGHTER_COUNT, portfolio: DEFAULT_FIGHTER_COUNT });
  const fightTimer = useRef<number>();
  const fightArea: FightArea = showIntro ? 'intro' : 'portfolio';
  const fighterCount = fighterCounts[fightArea];
  const main = useRef<HTMLElement>(null);
  const workspace = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!engine || fighterCount === 0 || isReducedMotion()) return;
    function cueFight() {
      if (isReducedMotion()) return;
      const played = !document.hidden && engine?.playCursorDuel(fighterCount);
      fightTimer.current = window.setTimeout(cueFight, document.hidden ? 4000 : played ? random(1850, 2250) : random(350, 660));
    }
    fightTimer.current = window.setTimeout(cueFight, random(95, 195));
    return () => window.clearTimeout(fightTimer.current);
  }, [engine, fighterCount, fightArea]);

  function changeFighterCount(area: FightArea, value: number) {
    const count = clamp(value, 0, MAX_FIGHTER_COUNT);
    if (count === fighterCounts[area]) return;
    if (count > 0) lastFighterCounts.current[area] = count;
    if (area === fightArea) {
      window.clearTimeout(fightTimer.current);
      engine?.stopCursorDuel();
    }
    setFighterCounts((current) => ({ ...current, [area]: count }));
  }

  function fightMenu(area: FightArea): FightMenuProps {
    const count = fighterCounts[area];
    return {
      count,
      onAdjust: (change) => changeFighterCount(area, count + change),
      onToggle: () => changeFighterCount(area, count > 0 ? 0 : lastFighterCounts.current[area]),
    };
  }

  function enterWorkspace() {
    window.clearTimeout(fightTimer.current);
    rememberWorkspaceEntry();
    setShowIntro(false);
    main.current?.focus({ preventScroll: true });
  }

  function replayIntro() {
    window.clearTimeout(fightTimer.current);
    window.scrollTo({ top: 0, behavior: 'instant' });
    setShowIntro(true);
  }

  const portfolioFights = fightMenu('portfolio');

  return (
    <ConstructionContext.Provider value={engine}>
      <div className="app" ref={workspace}>
        <BuildAction className="skip-link" href="#main" label="Skip to content" />
        <Nav engine={engine} fights={portfolioFights} />
        <main id="main" ref={main} tabIndex={-1}>
          <Hero engine={engine} animateName={!showIntro} fights={portfolioFights} />
          <Work engine={engine} />
          <Expertise />
          <About />
          <Contact />
        </main>
        <Footer onReplayIntro={replayIntro} />
      </div>
      {showIntro && <WorkspaceIntro engine={engine} workspace={workspace} onEnter={enterWorkspace} fights={fightMenu('intro')} />}
    </ConstructionContext.Provider>
  );
}
