import { BuiltText, BuiltLink } from './Build';
export function WaitlistStrip() {
  return <section aria-label="Portfolio details" className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y-[0.5px] border-white/25 bg-black text-white">
    <div className="px-6 py-5 border-b-[0.5px] lg:border-b-0 border-white/25"><BuiltText id="waitlist-label-1" lines={['Computer science / India']} className="mono-note" /></div>
    <div className="bg-white text-black flex items-center justify-center min-h-[64px]"><BuiltLink id="waitlist-join" lines={['EXPLORE WORK ↗']} href="#work" className="font-bold text-xs tracking-wider" /></div>
    <div className="px-6 py-5 border-r-[0.5px] border-white/25 flex items-center justify-center"><BuiltText id="waitlist-label-2" lines={['2026']} className="text-2xl font-mono" /></div>
    <div className="px-6 py-5"><BuiltText id="waitlist-label-3" lines={['Personal portfolio', 'AI / Web / Software']} className="mono-note" /></div>
  </section>;
}
