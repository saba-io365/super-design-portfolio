import { ArrowUp, Github, RotateCcw } from 'lucide-react';
import { github } from '../config/site';
import { BrandMark } from './BrandMark';
import { BuildAction, TypeWords } from './Build';

export function Footer({ onReplayIntro }: { onReplayIntro: () => void }) {
  return (
    <footer className="site-footer" data-section="footer">
      <div className="shell footer-inner">
        <span className="footer-brand">
          <BrandMark id="footer-logo" priority={13} />
          <TypeWords>Sabareesh M / Portfolio</TypeWords>
        </span>
        {github && <BuildAction href={github} className="footer-profile" leading={<Github size={15} />} label="GitHub profile" />}
        <BuildAction label="Replay intro" className="footer-replay" leading={<RotateCcw size={14} />} onClick={onReplayIntro} />
        <BuildAction href="#top" label="Back to top" trailing={<ArrowUp size={14} />} />
      </div>
    </footer>
  );
}
