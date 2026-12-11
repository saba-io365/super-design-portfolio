import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { ArrowRight, Braces, CornerDownRight, FileCode2, Terminal } from 'lucide-react';
import type { AgentEngine } from '../agents/AgentEngine';
import { sourceFiles } from '../config/sources';
import { isReducedMotion } from '../utils/dom';
import { AgentName } from './AgentName';
import { BrandMark } from './BrandMark';
import { BuildAction, BuiltIcon, BuiltText, TypeWords } from './Build';
import { CodeSheet } from './CodeEditor';
import { FightMenu, type FightMenuProps } from './FightMenu';

const identitySource = sourceFiles[0];
const previewLines = identitySource.lines.slice(0, 4);

const EXIT_DURATION = 620;
export function WorkspaceIntro({ engine, workspace, onEnter, fights }: {
  engine: AgentEngine | null;
  workspace: RefObject<HTMLDivElement>;
  onEnter: () => void;
  fights: FightMenuProps;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const editor = useRef<HTMLDivElement>(null);
  const exits = useRef<Animation[]>([]);
  const finished = useRef(false);
  const restorePause = useRef(false);
  const carryingAgents = useRef(false);

  useLayoutEffect(() => {
    const modal = dialog.current;
    if (!modal || finished.current) return;
    if (!modal.open) modal.showModal();
    if (!engine) return;
    restorePause.current = engine.isPaused;
    engine.playOverlay(modal);
  }, [engine]);

  useEffect(() => () => {
    for (const animation of exits.current) animation.cancel();
  }, []);

  function finish() {
    if (finished.current) return;
    finished.current = true;
    for (const animation of exits.current) animation.cancel();
    engine?.setOverlayHost(null, carryingAgents.current);
    if (restorePause.current) engine?.pause();
    dialog.current?.close();
    onEnter();
  }

  function enter() {
    if (exits.current.length || finished.current) return;
    if (isReducedMotion() || !backdrop.current?.animate || !surface.current?.animate) {
      finish();
      return;
    }

    if (workspace.current && engine && !restorePause.current) {
      engine.carryOverlayAgents(workspace.current);
      carryingAgents.current = true;
    }
    const front = surface.current.animate([
      { opacity: 1, transform: 'translateY(0)' },
      { opacity: 0, transform: 'translateY(-22px)' },
    ], { duration: 445, easing: 'ease-in', fill: 'forwards' });
    const fade = backdrop.current.animate([
      { opacity: 1 },
      { opacity: 1, offset: 0.31 },
      { opacity: 0 },
    ], { duration: EXIT_DURATION, easing: 'cubic-bezier(.35, 0, .4, 1)', fill: 'forwards' });
    exits.current = [front, fade];
    if (editor.current) {
      exits.current.push(editor.current.animate([
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(18px)' },
      ], { duration: 320, easing: 'ease-in', fill: 'forwards' }));
    }
    void fade.finished.then(finish, () => {});
  }

  return (
    <dialog className="workspace-intro" ref={dialog} aria-label="Sabareesh M workspace introduction"
      onCancel={(event) => { event.preventDefault(); finish(); }}>
      <div className="intro-backdrop" ref={backdrop} aria-hidden="true" />
      <div className="intro-surface" ref={surface} data-section="workspace-intro">
        <div className="intro-shell">
          <header className="intro-rail mono">
            <div className="intro-brand">
              <BrandMark id="intro-logo" priority={29} />
              <BuiltText as="span" id="intro-path" lines={['~/saba-io']} priority={16} />
            </div>
            <div className="intro-rail-controls">
              <FightMenu {...fights} />
              <button className="intro-skip" type="button" onClick={finish}>Skip intro <CornerDownRight size={15} aria-hidden="true" /></button>
            </div>
          </header>

          <div className="intro-body">
            <div className="intro-lockup">
              <div className="intro-name-meta mono">
                <BuiltText as="span" id="intro-identity-label" lines={['/ DEVELOPER WORKSPACE']} priority={17} />
                <BuiltIcon priority={19}><Braces size={22} strokeWidth={1.25} /></BuiltIcon>
              </div>
              <AgentName id="intro-name" className="intro-name" priority={30} />
              <div className="intro-byline mono">
                <BuiltText id="intro-byline" lines={['Software development / CSE']} priority={15} />
                <BuiltIcon className="intro-cross" priority={12}>+</BuiltIcon>
              </div>
            </div>

            <div className="intro-desk" ref={editor}>
              <section className="intro-pane" aria-labelledby="intro-source-label">
                <h2 className="intro-pane-header mono" id="intro-source-label">
                  <BuiltIcon><FileCode2 size={15} /></BuiltIcon> <TypeWords>{identitySource.name}</TypeWords>
                </h2>
                <CodeSheet id="intro-source" firstLine={identitySource.firstLine} lines={previewLines}
                  label="Developer source excerpt" priority={24} />
              </section>
              <section className="intro-pane intro-terminal" aria-labelledby="intro-shell-label">
                <h2 className="intro-pane-header mono" id="intro-shell-label">
                  <BuiltIcon><Terminal size={15} /></BuiltIcon> <TypeWords>Simulated shell</TypeWords>
                </h2>
                <BuiltText as="pre" className="intro-transcript mono" id="intro-terminal"
                  lines={['$ whoami', 'saba-io', '$ git branch --show-current', 'main']}
                  durationMs={1750} roleHint="backend" priority={22} label="Workspace shell output" />
              </section>
            </div>
          </div>

          <div className="intro-actions">
            <BuildAction className="intro-enter mono" label="RUN PORTFOLIO" priority={23} onClick={enter}
              trailing={<ArrowRight size={25} strokeWidth={1.5} />} />
          </div>
        </div>
      </div>
    </dialog>
  );
}
