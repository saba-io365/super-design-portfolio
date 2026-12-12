import { useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Terminal as TerminalIcon } from 'lucide-react';
import { github, projects } from '../config/site';
import { BuildAction, BuiltIcon, BuiltText, TypeWords } from './Build';

const commands = ['help', 'whoami', 'about', 'skills', 'projects', 'github', 'contact', 'neofetch', 'ls', 'pwd', 'clear'] as const;
type Command = typeof commands[number];

type Output = { lines: string[]; links?: { label: string; href: string }[] };
const output: Record<Exclude<Command, 'clear'>, Output> = {
  help: { lines: ['Commands', '  help  whoami  about  skills', '  projects  github  contact', '  neofetch  ls  pwd  clear', '↑ / ↓ recall history. Tab completes a command.'] },
  whoami: { lines: ['Sabareesh M'] },
  about: { lines: ['B.E. Computer Science and Engineering student and software developer.', 'I build interactive web experiments and explore local AI, Linux and graphics.'], links: [{ label: 'Read about me', href: '#about' }] },
  skills: { lines: ['In projects   C, JavaScript, TypeScript, React, WebGL, Electron', 'Exploring     C++, Python, Java, Rust and local AI'], links: [{ label: 'Open the stack', href: '#expertise' }] },
  projects: { lines: ['flowstate/', 'super-design-portfolio/', 'C_Projects/', 'MotionWall Android  [private]'], links: [{ label: 'Project index', href: '#work' }, { label: projects.flowstate.name, href: '#flowstate' }, { label: projects.c.name, href: '#c-projects' }] },
  github: { lines: ['Public repositories and activity'], links: github ? [{ label: 'GitHub profile', href: github }] : [] },
  contact: { lines: ['Find me on GitHub.'], links: github ? [{ label: 'GitHub profile', href: github }] : [] },
  neofetch: { lines: ['   /\\     saba-io@portfolio', '  /__\\    Host     Browser', ' /_/\\_\\   Shell    Simulated', '          Branch   main', '          UI       React + TypeScript'] },
  ls: { lines: ['developer.ts  splat.glsl  STDGRADE.c', 'works/  stack/  about/'] },
  pwd: { lines: ['/home/saba-io/portfolio'] },
};

interface Entry {
  id: number;
  input: string;
  result: Output;
}

export function Terminal() {
  const [input, setInput] = useState('');
  const [entries, setEntries] = useState<Entry[]>([]);
  const [showIntro, setShowIntro] = useState(true);
  const history = useRef<string[]>([]);
  const historyIndex = useRef(0);
  const draft = useRef('');
  const nextId = useRef(0);
  const log = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const viewport = log.current;
    const latest = viewport?.lastElementChild;
    if (entries.length && viewport && latest) {
      viewport.scrollTop += latest.getBoundingClientRect().top - viewport.getBoundingClientRect().top - 5;
    }
  }, [entries]);

  function run(raw: string) {
    const value = raw.trim();
    if (!value) return;
    history.current = [...history.current.slice(-49), value];
    historyIndex.current = history.current.length;
    draft.current = '';
    setInput('');
    const command = value.toLowerCase();
    if (command === 'clear') {
      setEntries([]);
      setShowIntro(false);
      return;
    }
    const id = nextId.current++;
    const result = Object.prototype.hasOwnProperty.call(output, command)
      ? output[command as Exclude<Command, 'clear'>]
      : { lines: [`Command not found: ${value}`, 'Type help for available commands.'] };
    setEntries((previous) => [...previous.slice(-29), { id, input: value, result }]);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      if (!history.current.length) return;
      event.preventDefault();
      if (historyIndex.current === history.current.length) draft.current = input;
      const delta = event.key === 'ArrowUp' ? -1 : 1;
      historyIndex.current = Math.max(0, Math.min(history.current.length, historyIndex.current + delta));
      setInput(history.current[historyIndex.current] ?? draft.current);
    }
    if (event.key === 'Tab' && input.trim()) {
      const matches = commands.filter((command) => command.startsWith(input.trim().toLowerCase()));
      if (matches.length === 1 && matches[0] && matches[0] !== input) {
        event.preventDefault();
        setInput(matches[0]);
      }
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run(input);
  }

  return (
    <section className="workspace-panel terminal" id="terminal" aria-labelledby="terminal-title">
      <div className="panel-bar mono">
        <h2 id="terminal-title"><BuiltIcon><TerminalIcon size={15} /></BuiltIcon> <TypeWords>Terminal</TypeWords></h2>
        <TypeWords className="panel-detail">Simulated shell</TypeWords>
      </div>
      <div className="terminal-log mono" ref={log} data-output-viewport role="log" aria-label="Command output" tabIndex={0}>
        <div className="terminal-intro" hidden={!showIntro}>
          <div className="terminal-entry"><TypeWords className="prompt">$</TypeWords>
            <BuiltText id="terminal-command" as="span" lines={['whoami']} priority={9} roleHint="backend" label="terminal · whoami" />
          </div>
          <BuiltText id="terminal-intro" lines={['Sabareesh M', 'Software developer · CSE student']} priority={8} roleHint="backend" label="terminal · output" />
        </div>
        {entries.map(({ id, input: command, result }, index) => (
          <div className="terminal-result" key={id}>
            <BuiltText id={`terminal-result-${id}`} as="pre" className="terminal-transcript"
              lines={[`$ ${command}`, ...result.lines]} roleHint="backend" priority={18}
              label={`terminal · ${command}`} scrollCaret={index === entries.length - 1} />
            {result.links?.map(({ label, href }) => <BuildAction key={href} href={href} label={label} trailing={<span>↗</span>} />)}
          </div>
        ))}
      </div>
      <div className="terminal-commands mono" aria-label="Common commands">
        {(['help', 'projects', 'neofetch'] as const).map((command) =>
          <BuildAction key={command} label={command} onClick={() => run(command)} />,
        )}
      </div>
      <form className="terminal-form mono" onSubmit={onSubmit}>
        <span aria-hidden="true"><TypeWords className="prompt">$</TypeWords></span>
        <div className="terminal-input-wrap">
          <input id="terminal-input" aria-label="Terminal command" value={input} onChange={(event) => setInput(event.target.value)}
            onKeyDown={onKeyDown} maxLength={120} autoComplete="off"
            autoCapitalize="none" spellCheck={false} enterKeyHint="go" />
          <span className="terminal-placeholder" hidden={!!input} aria-hidden="true"><TypeWords>Type a command</TypeWords></span>
        </div>
        <BuildAction type="submit" label="Run" trailing={<span>↵</span>} />
      </form>
    </section>
  );
}
