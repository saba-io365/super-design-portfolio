import { Braces, CodeXml, Cpu, GitBranch, Layers3 } from 'lucide-react';
import { BuiltIcon, BuiltText, TypeWords } from '../components/Build';

const technologies = [
  {
    label: 'Interface',
    where: 'Portfolio + Flowstate',
    icon: CodeXml,
    marks: [['react', 'React'], ['typescript', 'TypeScript'], ['javascript', 'JavaScript'], ['html5', 'HTML'], ['css', 'CSS']],
  },
  {
    label: 'Graphics + desktop',
    where: 'Flowstate',
    icon: Layers3,
    marks: [['webgl', 'WebGL'], ['electron', 'Electron']],
  },
  {
    label: 'Programs + tooling',
    where: 'C exercises + project workflow',
    icon: GitBranch,
    marks: [['c', 'C'], ['git', 'Git'], ['github', 'GitHub'], ['linux', 'Linux']],
  },
  {
    label: 'Exploring',
    where: 'Languages + local AI',
    icon: Cpu,
    marks: [['cplusplus', 'C++'], ['python', 'Python'], ['openjdk', 'Java · OpenJDK'], ['rust', 'Rust']],
  },
] as const;

export function Expertise() {
  return (
    <section id="expertise" data-section="stack" className="stack-section">
      <div className="shell">
        <div className="section-index mono"><TypeWords>02 / STACK</TypeWords><BuiltIcon><Braces size={18} /></BuiltIcon></div>
        <div className="stack-layout">
          <div className="stack-heading">
            <BuiltText as="h2" id="stack-title" lines={['Tools', '& traces.']} priority={12} />
            <BuiltIcon className="stack-glyph mono">[<span> ]</span></BuiltIcon>
          </div>
          <div className="stack-tree">
            {technologies.map(({ label, where, icon: Icon, marks }, index) => (
              <div className="stack-row" key={label}>
                <div className="stack-label">
                  <BuiltIcon className="stack-node-icon"><Icon size={18} strokeWidth={1.5} /></BuiltIcon>
                  <div><BuiltText as="h3" id={`stack-group-${index}`} lines={[label]} /><TypeWords className="mono">{where}</TypeWords></div>
                </div>
                <ul className="stack-marks mono">
                  {marks.map(([mark, name]) => (
                    <li key={mark}>
                      <BuiltIcon id={`mark-${mark}`} priority={9}>
                        <img src={`${import.meta.env.BASE_URL}marks/${mark}.svg`} alt="" width={23} height={23} decoding="async" />
                      </BuiltIcon>
                      <TypeWords>{name}</TypeWords>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
