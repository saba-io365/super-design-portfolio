import { Activity, ArrowUpRight, Radio, Search, ShieldCheck } from 'lucide-react';

export function ShipRadarPreview() {
  return (
    <div
      className="project-preview build-image"
      data-build="image"
      data-id="preview-shipradar"
      data-priority={7}
      data-label="shipradar / preview"
      role="img"
      aria-label="ShipRadar demonstration preview: a dark freight tracking interface with lanes, a route map and an anomaly panel."
    >
      <div className="reveal-surface preview-shell preview-shell--ship">
        <div className="preview-bar">
          <div className="preview-brand">
            <span className="preview-logo preview-logo--blue" />
            ShipRadar
          </div>
          <div className="preview-tabs">
            <span className="is-active">Network</span>
            <span>Lanes</span>
            <span>Exceptions</span>
          </div>
          <div className="preview-right">
            <span className="preview-live">
              <span className="preview-live-dot" /> Live
            </span>
            <Radio size={12} aria-hidden="true" />
          </div>
        </div>

        <div className="preview-ship-body">
          <aside className="preview-rail">
            <div className="preview-rail-head">
              <span>Active lanes</span>
              <span>24</span>
            </div>
            {[
              { code: 'RTM → SIN', eta: '14h 08m', state: 'On time', accent: false },
              { code: 'LAX → HAM', eta: '02h 44m', state: 'Late +6h', accent: true },
              { code: 'SHA → RTM', eta: '31h 12m', state: 'On time', accent: false },
              { code: 'JEA → FEL', eta: '08h 51m', state: 'Watch', accent: false },
            ].map((lane) => (
              <div className={`preview-lane${lane.accent ? ' is-accent' : ''}`} key={lane.code}>
                <div className="preview-lane-code">{lane.code}</div>
                <div className="preview-lane-meta">
                  <span>{lane.eta}</span>
                  <span className="preview-lane-state">{lane.state}</span>
                </div>
              </div>
            ))}
            <div className="preview-rail-foot">
              <Search size={11} aria-hidden="true" />
              <span>Search 14 carriers</span>
            </div>
          </aside>

          <div className="preview-map">
            <svg viewBox="0 0 560 330" aria-hidden="true">
              <defs>
                <pattern id="mapGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M40 0H0V40" fill="none" stroke="#262626" strokeWidth="1" />
                </pattern>
                <linearGradient id="routeGlow" x1="0" x2="1">
                  <stop offset="0%" stopColor="#245BFF" stopOpacity="0.15" />
                  <stop offset="50%" stopColor="#245BFF" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#245BFF" stopOpacity="0.2" />
                </linearGradient>
              </defs>
              <rect width="560" height="330" fill="url(#mapGrid)" />
              <path
                d="M60 236 C 150 180, 190 260, 286 210 S 430 96, 506 132"
                stroke="url(#routeGlow)"
                strokeWidth="1.6"
                fill="none"
              />
              <path
                d="M60 236 C 150 180, 190 260, 286 210 S 430 96, 506 132"
                stroke="#E8FF00"
                strokeWidth="1"
                strokeDasharray="2 7"
                fill="none"
              />
              <path
                d="M96 74 C 180 120, 300 88, 388 160 S 470 208, 512 190"
                stroke="#4a4a4a"
                strokeWidth="1"
                fill="none"
              />
              {[
                [60, 236],
                [286, 210],
                [506, 132],
                [96, 74],
                [388, 160],
              ].map(([cx, cy]) => (
                <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3" fill="#245BFF" />
              ))}
              <circle cx="286" cy="210" r="11" fill="none" stroke="#E8FF00" strokeWidth="1" />
              <circle cx="430" cy="96" r="2.4" fill="#929292" />
              <circle cx="200" cy="288" r="2.4" fill="#929292" />
              <text x="52" y="262" className="preview-svg-label">ROTTERDAM</text>
              <text x="268" y="238" className="preview-svg-label">SUEZ</text>
              <text x="480" y="120" className="preview-svg-label">SINGAPORE</text>
              <text x="322" y="176" className="preview-svg-label preview-svg-label--volt">ETA -14h</text>
            </svg>
            <div className="preview-map-card">
              <div className="preview-map-card-head">
                <span>ANOMALY / LANE 02</span>
                <ArrowUpRight size={12} aria-hidden="true" />
              </div>
              <p>Carrier feed delayed 6h. Re-route proposed with 94% confidence.</p>
              <div className="preview-map-card-row">
                <span>ETA recovery</span>
                <span className="is-volt">+3h 20m</span>
              </div>
            </div>
            <div className="preview-scale">
              <span>0</span>
              <span className="preview-scale-bar" />
              <span>1200 NM</span>
            </div>
          </div>
        </div>

        <div className="preview-foot">
          <span>2.4M events / day</span>
          <span>p95 180ms</span>
          <span>14 feeds</span>
          <span className="is-volt">Demonstration build</span>
        </div>
      </div>
    </div>
  );
}

export function IgnitronPreview() {
  return (
    <div
      className="project-preview build-image"
      data-build="image"
      data-id="preview-ignitron"
      data-priority={7}
      data-label="ignitron / preview"
      role="img"
      aria-label="Ignitron Clinical demonstration preview: a dark patient workspace with an infusion response chart, dose bars and vitals."
    >
      <div className="reveal-surface preview-shell preview-shell--clinical">
        <div className="preview-bar">
          <div className="preview-brand">
            <span className="preview-logo preview-logo--volt" />
            Ignitron Clinical
          </div>
          <div className="preview-tabs">
            <span className="is-active">Workspace</span>
            <span>Protocols</span>
            <span>Audit</span>
          </div>
          <div className="preview-right">
            <ShieldCheck size={12} aria-hidden="true" />
            <span>FHIR · verified</span>
          </div>
        </div>

        <div className="preview-clinical-body">
          <aside className="preview-patient-list">
            <div className="preview-rail-head">
              <span>Unit 4B</span>
              <span>12</span>
            </div>
            {[
              { name: 'A. Okafor', id: 'MRN 4471', active: true },
              { name: 'J. Lindqvist', id: 'MRN 4482', active: false },
              { name: 'M. Haddad', id: 'MRN 4490', active: false },
              { name: 'R. Tanaka', id: 'MRN 4503', active: false },
            ].map((patient) => (
              <div
                className={`preview-patient${patient.active ? ' is-active' : ''}`}
                key={patient.id}
              >
                <span className="preview-avatar" />
                <span>
                  <strong>{patient.name}</strong>
                  <em>{patient.id}</em>
                </span>
              </div>
            ))}
            <div className="preview-rail-foot">
              <Activity size={11} aria-hidden="true" />
              <span>Live vitals · 1s</span>
            </div>
          </aside>

          <div className="preview-clinical-main">
            <div className="preview-clinical-head">
              <div>
                <span className="preview-eyebrow">Patient / A. Okafor</span>
                <h4>Infusion response · cycle 3</h4>
              </div>
              <span className="preview-chip">Dose locked</span>
            </div>

            <div className="preview-wave">
              <svg viewBox="0 0 460 140" aria-hidden="true">
                <pattern id="waveGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M20 0H0V20" fill="none" stroke="#242424" strokeWidth="1" />
                </pattern>
                <rect width="460" height="140" fill="url(#waveGrid)" />
                <path
                  d="M0 96 L24 96 L32 94 L40 96 L56 96 L64 60 L70 96 L92 96 L100 92 L108 96 L128 96 L136 78 L144 96 L170 96 L178 30 L184 96 L212 96 L220 88 L228 96 L252 96 L260 66 L266 96 L296 96 L304 94 L312 96 L340 96 L348 52 L354 96 L388 96 L396 90 L404 96 L460 96"
                  fill="none"
                  stroke="#245BFF"
                  strokeWidth="1.5"
                />
                <path
                  d="M0 112 H460"
                  stroke="#303030"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                />
                <line x1="178" y1="18" x2="178" y2="126" stroke="#E8FF00" strokeWidth="1" />
                <circle cx="178" cy="30" r="3" fill="#E8FF00" />
                <text x="184" y="26" className="preview-svg-label preview-svg-label--volt">
                  PEAK 142
                </text>
              </svg>
              <div className="preview-dose-row">
                {[0.3, 0.5, 0.72, 0.4, 0.86, 0.62, 0.35, 0.5].map((height, index) => (
                  <span
                    key={`dose-${index}`}
                    className={index === 4 ? 'is-volt' : ''}
                    style={{ height: `${height * 100}%` }}
                  />
                ))}
              </div>
              <div className="preview-axis">
                <span>08:00</span>
                <span>12:00</span>
                <span>16:00</span>
                <span>20:00</span>
              </div>
            </div>

            <div className="preview-vitals">
              {[
                { label: 'HR', value: '78', unit: 'bpm' },
                { label: 'SpO₂', value: '98', unit: '%' },
                { label: 'BP', value: '118/76', unit: 'mmHg' },
              ].map((vital) => (
                <div className="preview-vital" key={vital.label}>
                  <span>{vital.label}</span>
                  <strong>{vital.value}</strong>
                  <em>{vital.unit}</em>
                </div>
              ))}
            </div>
          </div>

          <aside className="preview-clinical-side">
            <div className="preview-side-block">
              <span className="preview-eyebrow">Protocol</span>
              <p>Reduced clearance flag. Dose ceiling enforced at 82%.</p>
            </div>
            <div className="preview-side-block is-alert">
              <span className="preview-eyebrow">Review</span>
              <p>Renal panel changed 3h ago. Re-check before cycle 4.</p>
            </div>
            <div className="preview-side-block">
              <span className="preview-eyebrow">Audit</span>
              <ul>
                <li>09:12 Dose confirmed</li>
                <li>09:04 Vitals accepted</li>
                <li>08:57 Protocol updated</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
