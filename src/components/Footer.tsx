import { ArrowUp, Github, RotateCcw } from 'lucide-react';
import { github } from '../config/site';
import { BuildAction, TypeWords } from './Build';

export function Footer({ onReplayIntro }: { onReplayIntro: () => void }) {
  return (
    <footer className="site-footer" data-section="footer">
      <div className="shell footer-inner">
        <BuildAction href={github} className="footer-profile" leading={<Github size={15} />} label="saba-io" />
        <TypeWords>Sabareesh M / Portfolio</TypeWords>
        <BuildAction label="Replay intro" className="footer-replay" leading={<RotateCcw size={14} />} onClick={onReplayIntro} />
        <BuildAction href="#top" label="Back to top" trailing={<ArrowUp size={14} />} />
      </div>
    </footer>
  );
}
