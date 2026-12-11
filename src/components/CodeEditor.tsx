import { useState, type KeyboardEvent } from 'react';
import { Braces, ExternalLink, FolderTree, GitBranch } from 'lucide-react';
import { sourceFiles } from '../config/sources';
import { useBuildTarget } from '../hooks/useBuildTarget';
import { BuildAction, BuiltIcon, TypeWords } from './Build';
import { tokenize } from '../utils/syntax';

function HighlightedLine({ line }: { line: string }) {
  return <>{tokenize(line).map(({ text, kind }, index) =>
    kind ? <span key={index} className={`syntax-${kind}`}>{text}</span> : text,
  )}</>;
}

export function CodeSheet({ id, lines, firstLine, label, priority = 11 }: {
  id: string;
  lines: readonly string[];
  firstLine: number;
  label: string;
  priority?: number;
}) {
  const ref = useBuildTarget();
  return (
    <div ref={ref} className="code-sheet mono" data-build="code" data-id={id}
      data-priority={priority} data-role="frontend" data-label={label} data-lines={JSON.stringify(lines)}>
      <pre className="sr-only">{lines.join('\n')}</pre>
      {lines.map((line, lineIndex) => (
        <div className="code-row" key={lineIndex} aria-hidden="true">
          <span className="line-number">{firstLine + lineIndex}</span>
          <code className="code-cell">
            <span className="code-reserve"><HighlightedLine line={line} /></span>
            <span className="tw-line" />
          </code>
        </div>
      ))}
    </div>
  );
}

export function CodeEditor() {
  const [selected, setSelected] = useState(0);
  const file = sourceFiles[selected] ?? sourceFiles[0];

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % sourceFiles.length;
    else if (event.key === 'ArrowLeft') next = (index + sourceFiles.length - 1) % sourceFiles.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = sourceFiles.length - 1;
    else return;
    event.preventDefault();
    setSelected(next);
    event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role=tab]')[next]?.focus();
  }

  return (
    <section className="workspace-panel editor" aria-labelledby="editor-title">
      <div className="panel-bar mono">
        <h2 id="editor-title"><BuiltIcon><Braces size={15} /></BuiltIcon> <TypeWords>Source editor</TypeWords></h2>
        <span className="panel-detail"><BuiltIcon><FolderTree size={14} /></BuiltIcon> <TypeWords>~/portfolio</TypeWords></span>
      </div>
      <div className="editor-tabs mono" role="tablist" aria-label="Source files">
        {sourceFiles.map((source, index) => (
          <BuildAction key={source.id} role="tab" label={source.name}
            id={`tab-${source.id}`} aria-controls={`code-${source.id}`} aria-selected={index === selected}
            tabIndex={index === selected ? 0 : -1} onClick={() => setSelected(index)}
            onKeyDown={(event) => moveTab(event, index)}
            leading={<TypeWords className={`file-mark file-mark--${source.id}`}>{source.marker}</TypeWords>} />
        ))}
      </div>
      {sourceFiles.map((source, index) => (
        <div key={source.id} id={`code-${source.id}`} role="tabpanel" aria-labelledby={`tab-${source.id}`}
          tabIndex={0} hidden={selected !== index} className="editor-body">
          <CodeSheet id={`editor-${source.id}`} lines={source.lines} firstLine={source.firstLine} label={source.name} />
        </div>
      ))}
      <div className="panel-status mono">
        <span><BuiltIcon><GitBranch size={13} /></BuiltIcon> <TypeWords>main</TypeWords></span>
        <span><TypeWords>{file.language}</TypeWords> <TypeWords className="encoding">/ UTF-8</TypeWords></span>
        {file.href ? <BuildAction key={file.id} href={file.href} label="Source" aria-label={`View source for ${file.name}`} leading={<ExternalLink size={13} />} /> : <TypeWords>Read only</TypeWords>}
      </div>
    </section>
  );
}
