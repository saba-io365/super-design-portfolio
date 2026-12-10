import { useEffect } from 'react';
import gsap from 'gsap';
import Lenis from 'lenis';
import { Footer } from './components/Footer';
import { Nav } from './components/Nav';
import { WaitlistStrip } from './components/WaitlistStrip';
import { SystemGrid } from './components/SystemGrid';
import { useAgentEngine } from './hooks/useAgentEngine';
import { About } from './sections/About';
import { Contact } from './sections/Contact';
import { Expertise } from './sections/Expertise';
import { Hero } from './sections/Hero';
import { Stats } from './sections/Stats';
import { Work } from './sections/Work';
import { isReducedMotion } from './utils/dom';

export default function App() {
  useAgentEngine();

  useEffect(() => {
    if (isReducedMotion()) return;
    const lenis = new Lenis({
      lerp: 0.15,
      duration: 1.1,
      easing: (t: number) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
      wheelMultiplier: 1.25,
      anchors: true,
      autoRaf: true,
      respectReducedMotion: false,
    });
    const tick = (time: number): void => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <WaitlistStrip />
        <SystemGrid />
        <Stats />
        <Expertise />
        <About />
        <Work />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
