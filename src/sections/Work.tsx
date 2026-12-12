import { ArrowDownRight, ArrowUpRight, Binary, GitCommitHorizontal, Github, LockKeyhole, RotateCcw } from 'lucide-react';
import type { AgentEngine } from '../agents/AgentEngine';
import { ArchDiagram } from '../components/ArchDiagram';
import { BuildAction, BuiltIcon, BuiltText, TypeWords } from '../components/Build';
import { CProjectPreview, FlowstatePreview, ProjectLink, RepositoryFiles } from '../components/ProjectPreviews';
import { github, projects } from '../config/site';
import { sourceFiles } from '../config/sources';

type Project = typeof projects[keyof typeof projects];

function Changes({ project, id }: { project: Project; id: string }) {
  return (
    <ul className="commit-list mono" data-build="graphic" data-id={`${id}-commits`} data-role="reviewer" data-label="Git history">
      {project.changes.map(([sha, description]) => (
        <li key={sha}>
          {project.repo ? <BuildAction href={`${project.repo}/commit/${sha}`} aria-label={`${sha}: ${description}`} leading={<GitCommitHorizontal size={15} />}>
            <code><TypeWords>{sha}</TypeWords></code><TypeWords>{description}</TypeWords>
          </BuildAction> : <span><code>{sha}</code> {description}</span>}
        </li>
      ))}
    </ul>
  );
}

export function Work({ engine }: { engine: AgentEngine | null }) {
  return (
    <section id="work" data-section="work" className="work-section">
      <div className="shell">
        <div className="section-index mono"><TypeWords>01 / PROJECT INDEX</TypeWords><TypeWords>PROJECT NOTES AND DEMOS</TypeWords></div>
        <div className="section-heading work-heading">
          <BuiltText as="h2" id="work-heading" lines={['Selected work.']} priority={12} />
          <BuiltIcon className="work-arrow"><ArrowDownRight strokeWidth={1} /></BuiltIcon>
        </div>

        <article id="flowstate" className="flow-project project">
          <div className="project-rail mono"><TypeWords>01 / FLOWSTATE</TypeWords><TypeWords>WEBGL · JAVASCRIPT · ELECTRON</TypeWords></div>
          <div className="flow-layout">
            <div className="flow-info">
              <BuiltText as="h3" className="project-title" id="flow-title" lines={['Flowstate']} priority={12} />
              <BuiltText id="flow-description" className="project-lead"
                lines={['A fluid field you can push around with a mouse or multiple fingers. The browser routes input to desktop or touch-specific WebGL code.']} />
              <div className="project-links">
                <ProjectLink href={projects.flowstate.live}>Live site</ProjectLink>
                <ProjectLink href={projects.flowstate.repo}>Repository</ProjectLink>
              </div>
              <ol className="fluid-pipeline mono" aria-label="Fluid simulation pipeline">
                <li><BuiltIcon className="pipeline-joint" /><TypeWords>Pointer input</TypeWords></li>
                <li><BuiltIcon className="pipeline-joint" /><TypeWords>Velocity + dye splats</TypeWords></li>
                <li><BuiltIcon className="pipeline-joint" /><TypeWords>Pressure + advection</TypeWords></li>
                <li><BuiltIcon className="pipeline-joint" /><TypeWords>WebGL draw</TypeWords></li>
              </ol>
            </div>
            <FlowstatePreview />
          </div>
          <div className="project-notes">
            <BuiltText id="flow-implementation" lines={['The pressure solve and advection passes update the velocity and dye textures on the GPU. Manual hue, saturation and lightness controls change the injected color. An Electron entry point loads the same page in a desktop window.']} />
            <div>
              {sourceFiles[1].href && <BuildAction className="inline-link mono" href={sourceFiles[1].href} label="Read the dye shader" trailing={<ArrowUpRight size={14} />} />}
              <Changes project={projects.flowstate} id="flowstate" />
            </div>
          </div>
        </article>

        <article id="agent-portfolio" className="agent-project project">
          <div className="project-rail mono"><TypeWords>02 / THIS SITE</TypeWords><TypeWords>REACT · TYPESCRIPT · CANVAS 2D</TypeWords></div>
          <div className="agent-layout">
            <ArchDiagram />
            <div>
              <BuiltText as="h3" className="project-title" id="agent-title" lines={['Agent-driven', 'portfolio']} priority={12} />
              <BuiltText id="agent-description" className="project-lead"
                lines={['This page is its own demo. Simulated collaborators claim visible components, build them and follow the real DOM caret as text wraps.']} />
              <div className="project-links">
                <BuildAction className="project-link project-link--replay mono" label="Replay this page" trailing={<RotateCcw size={14} />} onClick={() => engine?.replay({ fromTop: true })} />
                <ProjectLink href={projects.portfolio.repo}>Repository</ProjectLink>
                <ProjectLink href={projects.portfolio.live}>Live site</ProjectLink>
              </div>
            </div>
          </div>
          <div className="project-notes">
            <BuiltText id="agent-implementation" lines={['React owns the interface. The construction loop updates text, reveal progress and cursor physics outside React. The Vite app can be built locally and deployed to GitHub Pages.']} />
            <div>
              {projects.portfolio.repo && <BuildAction className="inline-link mono" href={`${projects.portfolio.repo}/blob/main/src/agents/AgentEngine.ts`} label="Inspect the engine" trailing={<ArrowUpRight size={14} />} />}
              <Changes project={projects.portfolio} id="portfolio" />
            </div>
          </div>
        </article>

        <article id="c-projects" className="c-project project">
          <div className="project-rail mono"><TypeWords>03 / C PROJECTS</TypeWords><TypeWords>C · STANDARD I/O · CLI</TypeWords></div>
          <div className="c-layout">
            <div>
              <BuiltText as="h3" className="project-title" id="c-title" lines={['C Projects']} priority={12} />
              <BuiltText id="c-description" className="project-lead"
                lines={['Small C exercises for arithmetic, file I/O, console menus and command-line arguments.']} />
              <RepositoryFiles files={['atm.c', 'CALCI.c', 'FEEDBACK.c', 'STDDATABASE.c', 'STDGRADE.c']}
                repo={projects.c.repo} revision={projects.c.revision} />
              <div className="project-links"><ProjectLink href={projects.c.repo}>Repository</ProjectLink></div>
            </div>
            <CProjectPreview />
          </div>
          <div className="project-notes">
            <BuiltText id="c-implementation" lines={['The grade report reads five marks from argv. A mark below 35 fails the report. All five exercises build with a C17 compiler.']} />
            <div>{sourceFiles[2].href && <BuildAction className="inline-link mono" href={sourceFiles[2].href} label="Read the report source" trailing={<ArrowUpRight size={14} />} />}<Changes project={projects.c} id="c" /></div>
          </div>
        </article>

        <article className="private-project project" id="motionwall">
          <div className="project-rail mono"><TypeWords>04 / MOTIONWALL</TypeWords><span><BuiltIcon><LockKeyhole size={14} /></BuiltIcon> <TypeWords>PRIVATE PROJECT</TypeWords></span></div>
          <div className="private-body">
            <div>
              <BuiltText as="h3" className="project-title" id="motionwall-title" lines={['MotionWall Android']} />
              <BuiltText id="motionwall-summary" className="project-lead" lines={['A private Android project. Source and previews are private.']} />
            </div>
            <BuiltIcon className="private-mark"><Binary strokeWidth={0.75} /></BuiltIcon>
          </div>
        </article>

        {github && <BuildAction className="github-index mono" href={`${github}?tab=repositories`} label="Browse public repositories" leading={<Github size={18} />} trailing={<ArrowUpRight size={16} />} />}
      </div>
    </section>
  );
}
