import { useEffect, useState } from 'react';
import { BuiltText } from './Build';

const INITIAL_SECONDS = 14 * 24 * 3600 + 6 * 3600 + 42 * 60 + 18;

function formatCountdown(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds);
  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(days)}:${pad(hours)}:${pad(mins)}:${pad(secs)}`;
}

export function WaitlistStrip() {
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState(false);
  const [remaining, setRemaining] = useState(INITIAL_SECONDS);

  useEffect(() => {
    const id = window.setInterval(() => {
      setRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setJoined(true);
    setEmail('');
  };

  return (
    <section
      aria-label="Early access"
      className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t-[0.5px] border-b-[0.5px] border-white/25 bg-black text-white"
    >
      {/* Cell 1: Email input with JetBrains Mono placeholder, no borders */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center px-6 py-5 border-b-[0.5px] sm:border-r-[0.5px] lg:border-b-0 border-white/25"
      >
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (joined) setJoined(false);
          }}
          placeholder={joined ? 'ACCESS_REQUESTED' : 'ENTER_EMAIL_ADDRESS'}
          aria-label="Email address"
          className="w-full bg-transparent border-0 outline-none focus:ring-0 text-white placeholder:text-white/40 text-xs uppercase tracking-wider"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        />
      </form>

      {/* Cell 2: Full-width JOIN button in #FFFFFF with #000000 text, tracking 0.3em */}
      <div className="flex items-stretch border-b-[0.5px] lg:border-r-[0.5px] lg:border-b-0 border-white/25">
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full h-full min-h-[64px] bg-[#FFFFFF] text-[#000000] font-bold text-xs uppercase tracking-[0.3em] hover:bg-white/90 transition-colors cursor-pointer"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          <BuiltText
            id="waitlist-join"
            as="span"
            lines={[joined ? 'JOINED' : 'JOIN']}
            priority={8}
            label="JOIN"
          />
        </button>
      </div>

      {/* Cell 3: Real-time countdown timer using JetBrains Mono font-size 24px */}
      <div className="flex items-center justify-center px-6 py-5 border-b-[0.5px] sm:border-b-0 sm:border-r-[0.5px] border-white/25">
        <span
          className="text-white tabular-nums tracking-wider"
          style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '24px' }}
        >
          {formatCountdown(remaining)}
        </span>
      </div>

      {/* Cell 4: Vertical stack of three system labels in 8px mono text with 0.4em tracking */}
      <div
        className="flex flex-col justify-center gap-1.5 px-6 py-5 uppercase text-white/70"
        style={{ fontFamily: "'JetBrains Mono', monospace" }}
      >
        <BuiltText
          id="waitlist-label-1"
          as="span"
          lines={['FREE_ACCESS']}
          priority={7}
          label="FREE_ACCESS"
          className="text-[8px] tracking-[0.4em] leading-none"
        />
        <BuiltText
          id="waitlist-label-2"
          as="span"
          lines={['LIMITED_SEATS']}
          priority={7}
          label="LIMITED_SEATS"
          className="text-[8px] tracking-[0.4em] leading-none"
        />
        <BuiltText
          id="waitlist-label-3"
          as="span"
          lines={['SYS_ONLINE']}
          priority={7}
          label="SYS_ONLINE"
          className="text-[8px] tracking-[0.4em] leading-none"
        />
      </div>
    </section>
  );
}
