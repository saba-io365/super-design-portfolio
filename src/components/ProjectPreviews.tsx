import { useContext, useRef, useState, type MouseEvent } from 'react';
import { ArrowUpRight, Expand, Play, X } from 'lucide-react';
import { projects } from '../config/site';
import { cRuns } from '../config/cRuns';
import { BuildAction, BuiltIcon, BuiltText, TypeWords } from './Build';
import { ConstructionContext, useBuildTarget } from '../hooks/useBuildTarget';

const base = import.meta.env.BASE_URL;
const mobilePreview = '(max-width: 540px)';
const screenshotAlt = 'Flowstate landing page with multicolored fluid behind the main headline';
const screenshots = [
  { file: 'flowstate-live-desktop.webp', width: 1440, height: 900, label: 'Desktop' },
  { file: 'flowstate-live-mobile.webp', width: 390, height: 844, label: 'Mobile' },
] as const;

export function FlowstatePreview() {
  const gallery = useRef<HTMLDialogElement>(null);
  const engine = useContext(ConstructionContext);
  const frameRef = useBuildTarget();
  const [mode, setMode] = useState<'gallery' | 'live' | null>(null);
  const [index, setIndex] = useState(0);
  const [desktop, mobile] = screenshots;
  const screenshot = screenshots[index] ?? desktop;

  function open(nextMode: 'gallery' | 'live') {
    const dialog = gallery.current;
    if (!dialog) return;
    dialog.showModal();
    engine?.setOverlayHost(dialog);
    if (nextMode === 'gallery') setIndex(window.matchMedia(mobilePreview).matches ? 1 : 0);
    setMode(nextMode);
  }

  function closeBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) gallery.current?.close();
  }

  return (
    <div className="flow-figure">
      <figure>
        <div className="flow-stage" data-build="image" data-id="flow-image" data-priority="11" data-role="designer" data-label="Flowstate screenshot">
          <div className="flow-image reveal-surface">
            <picture>
              <source media={mobilePreview} srcSet={`${base}projects/${mobile.file}`} width={mobile.width} height={mobile.height} />
              <img src={`${base}projects/${desktop.file}`} width={desktop.width} height={desktop.height}
                alt={screenshotAlt} loading="lazy" decoding="async" />
            </picture>
          </div>
          <BuiltIcon className="flow-coordinate flow-coordinate--top"><span>+<br />│</span></BuiltIcon>
          <BuiltIcon className="flow-coordinate flow-coordinate--bottom">┘</BuiltIcon>
        </div>
        <figcaption className="flow-caption mono">
          <BuiltText as="span" id="flow-caption" lines={['Project screenshots']} priority={6} />
          <div className="flow-caption-actions">
            <BuildAction label="Gallery" onClick={() => open('gallery')} leading={<Expand size={15} />} />
            <BuildAction className="flow-play" label="Run Flowstate" onClick={() => open('live')} leading={<Play size={17} fill="currentColor" />} />
          </div>
        </figcaption>
      </figure>
      <dialog ref={gallery} className="preview-dialog" aria-label={mode === 'live' ? 'Live Flowstate' : 'Flowstate screenshot gallery'}
        onClose={() => { engine?.setOverlayHost(null); setMode(null); }} onClick={closeBackdrop}>
        <div className="preview-inner">
          <div className="preview-bar mono">
            <strong>{mode && <TypeWords>{mode === 'live' ? 'Flowstate / live' : 'Flowstate / screenshots'}</TypeWords>}</strong>
            <BuildAction className="icon-button" onClick={() => gallery.current?.close()} aria-label="Close preview" priority={20} autoFocus leading={<X size={20} />} />
          </div>
          {mode === 'live' ? (
            <>
              <iframe className="flow-iframe" title="Flowstate live fluid simulation" src={projects.flowstate.live}
                sandbox="allow-scripts allow-downloads" referrerPolicy="no-referrer" allowFullScreen />
              <div className="preview-actions mono"><BuildAction href={projects.flowstate.live} target="_blank" rel="noreferrer" label="Open in a new tab" trailing={<ArrowUpRight size={14} />} /></div>
            </>
          ) : mode === 'gallery' ? (
            <>
              <div key={screenshot.file} ref={frameRef} data-build="image" data-id={screenshot.file} data-priority="11" data-label="Flowstate screenshot">
                <img className="gallery-image reveal-surface" src={`${base}projects/${screenshot.file}`} width={screenshot.width} height={screenshot.height}
                  alt={`${screenshot.label} view of the ${screenshotAlt}`} />
              </div>
              <div className="preview-actions mono" role="group" aria-label="Choose a screenshot">
                {screenshots.map(({ label }, position) => <BuildAction key={label} label={label} aria-pressed={position === index} onClick={() => setIndex(position)} />)}
              </div>
            </>
          ) : null}
        </div>
      </dialog>
    </div>
  );
}

export function CProjectPreview() {
  const [selected, setSelected] = useState(0);
  const run = cRuns[selected] ?? cRuns[0];
  return (
    <div className="c-preview">
      <div className="c-preview-top mono"><TypeWords>STDGRADE.c</TypeWords><TypeWords>Termux / clang</TypeWords></div>
      <div className="c-run-controls mono" role="group" aria-label="Student report sample">
        {cRuns.map(({ name }, index) => (
          <BuildAction key={name} label={name} aria-pressed={selected === index} onClick={() => setSelected(index)} />
        ))}
      </div>
      <div className="c-output mono" aria-live="polite">
        <BuiltText key={run.name} as="pre" id={`grade-run-${selected}`} label={run.name}
          priority={13} roleHint="debugger" lines={[`$ ${run.command}`, '', ...run.output.split('\n')]} />
      </div>
      <div className="c-patch mono" aria-label="Local build correction">
        <TypeWords>Local build correction · line 47</TypeWords>
        <code><TypeWords>- nprintf</TypeWords></code><code><TypeWords>+ printf</TypeWords></code>
      </div>
    </div>
  );
}

export function RepositoryFiles({ files, repo, revision }: { files: readonly string[]; repo: string; revision: string }) {
  return (
    <ul className="repo-files mono" data-build="graphic" data-id="c-file-tree" data-role="debugger" data-label="C source tree">
      {files.map((file) => (
        <li key={file}>
          <BuildAction href={`${repo}/blob/${revision}/${file}`} label={file}
            leading={<span>├─</span>} trailing={<ArrowUpRight size={13} />} />
        </li>
      ))}
    </ul>
  );
}

export function ProjectLink({ href, children }: { href: string; children: string }) {
  return <BuildAction className="project-link mono" href={href} label={children} trailing={<ArrowUpRight size={15} />} />;
}
