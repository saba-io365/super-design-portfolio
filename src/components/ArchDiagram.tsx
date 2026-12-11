/**
 * Reference architecture drawing. Paths draw themselves with the
 * component's construction progress (--p).
 */
export function ArchDiagram() {
  return (
    <figure
      className="arch-figure build-graphic"
      data-build="graphic"
      data-id="arch-diagram"
      data-priority={6}
      data-label="expertise / architecture map"
    >
      <div className="arch-frame">
        <div className="arch-frame-head">
          <span>AI / AGENT CONCEPT</span>
          <span>SKETCH</span>
        </div>
        <svg viewBox="0 0 720 380" role="img" aria-label="Reference architecture diagram">
          <defs>
            <pattern id="archGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M24 0H0V24" fill="none" stroke="#2a2a2a" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="720" height="380" fill="url(#archGrid)" opacity="0.7" />

          <g className="arch-lines">
            <path pathLength={1} d="M150 96 H300 Q320 96 320 116 V170" />
            <path pathLength={1} d="M150 190 H250 Q270 190 270 210 V250" />
            <path pathLength={1} d="M150 284 H300 Q320 284 320 264 V214" />
            <path pathLength={1} d="M320 190 H420" />
            <path pathLength={1} d="M470 190 H540 Q560 190 560 170 V120" />
            <path pathLength={1} d="M560 250 V286 Q560 306 540 306 H470" />
            <path pathLength={1} d="M560 210 H620" />
          </g>

          <g className="arch-nodes">
            <rect x="34" y="70" width="116" height="52" />
            <rect x="34" y="164" width="116" height="52" />
            <rect x="34" y="258" width="116" height="52" />
            <rect x="270" y="164" width="100" height="52" className="is-accent" />
            <rect x="420" y="164" width="100" height="52" />
            <rect x="534" y="68" width="112" height="52" />
            <rect x="534" y="286" width="112" height="52" />
          </g>

          <g className="arch-dots">
            <circle cx="320" cy="190" r="3.5" />
            <circle cx="470" cy="190" r="3.5" />
            <circle cx="590" cy="210" r="3.5" />
            <circle cx="340" cy="96" r="3.5" className="is-yellow" />
            <circle cx="270" cy="284" r="3.5" className="is-yellow" />
          </g>

          <g className="arch-labels">
            <text x="46" y="91">USER INPUT</text>
            <text x="46" y="109" className="is-dim">request</text>
            <text x="46" y="185">LOCAL MODEL</text>
            <text x="46" y="203" className="is-dim">inference</text>
            <text x="46" y="279">MEMORY</text>
            <text x="46" y="297" className="is-dim">context</text>
            <text x="282" y="185">AGENT</text>
            <text x="282" y="203" className="is-dim">orchestrator</text>
            <text x="432" y="185">TOOLS</text>
            <text x="432" y="203" className="is-dim">execution</text>
            <text x="546" y="89">BROWSER</text>
            <text x="546" y="107" className="is-dim">web tasks</text>
            <text x="546" y="307">FILES</text>
            <text x="546" y="325" className="is-dim">local tasks</text>
            <text x="622" y="202" className="is-yellow">UI</text>
          </g>
        </svg>
        <div className="arch-frame-foot">
          <span>Concept diagram</span>
          <span>Local AI</span>
          <span className="arch-live">Exploration</span>
        </div>
      </div>
    </figure>
  );
}
