export const studio = {
  name: 'SUPER DESIGN',
  legal: 'Super Design Studio',
  email: 'studio@superdesign.systems',
  phone: '+1 (415) 555-0117',
  location: 'Rotterdam / San Francisco',
  descriptor: 'Independent engineering studio',
} as const;

export const navItems = [
  { label: 'Work', href: '#work', id: 'nav-work' },
  { label: 'Expertise', href: '#expertise', id: 'nav-expertise' },
  { label: 'About', href: '#about', id: 'nav-about' },
  { label: 'Contact', href: '#contact', id: 'nav-contact' },
] as const;

export const stats = [
  { value: '99.98%', label: 'Production uptime across managed systems', id: 'stat-uptime' },
  { value: '47', label: 'Systems designed, built and handed over', id: 'stat-systems' },
  { value: '11', label: 'Countries with running deployments', id: 'stat-countries' },
  { value: '6', label: 'Disciplines working in one team', id: 'stat-disciplines' },
] as const;

export const capabilities = [
  {
    index: '01',
    title: 'Software architecture',
    description:
      'Domain boundaries, explicit contracts and failure modes designed before the first sprint.',
    tags: ['Systems design', 'Domain modelling', 'Review'],
    id: 'cap-architecture',
  },
  {
    index: '02',
    title: 'Intelligent systems',
    description:
      'Retrieval, evaluation and guardrails for models that must behave under real production load.',
    tags: ['RAG', 'Evaluation', 'Inference'],
    id: 'cap-intelligence',
  },
  {
    index: '03',
    title: 'Platform engineering',
    description:
      'Deployment pipelines, infrastructure as code and observability that survives an on-call week.',
    tags: ['Kubernetes', 'CI/CD', 'Telemetry'],
    id: 'cap-platform',
  },
  {
    index: '04',
    title: 'Interface systems',
    description:
      'Design systems and interaction performance for tools that operators live inside all day.',
    tags: ['Design systems', 'WebGL', 'Performance'],
    id: 'cap-interface',
  },
] as const;

export const projects = [
  {
    id: 'shipradar',
    name: 'ShipRadar',
    kicker: 'Demonstration build — logistics observability',
    summary:
      'A freight intelligence surface that turns scattered carrier feeds into one live operating picture.',
    role: 'Architecture / Interface / Realtime',
    stack: 'TypeScript · Go · ClickHouse',
    year: '2026',
    status: 'Concept demonstration',
    stats: ['2.4M events / day', '180ms p95 query', '14 carrier feeds'],
    layout: 'text-first',
  },
  {
    id: 'ignitron',
    name: 'Ignitron Clinical UI',
    kicker: 'Demonstration build — clinical workflow',
    summary:
      'A dense clinical workspace that keeps dosing decisions, vitals and audit history in one field of view.',
    role: 'Design system / Frontend / Data',
    stack: 'React · Rust · FHIR',
    year: '2025',
    status: 'Concept demonstration',
    stats: ['AA contrast', '42 components', 'Zero layout shift'],
    layout: 'preview-first',
  },
] as const;

export const socials = [
  { label: 'GitHub', href: 'https://github.com', id: 'social-github' },
  { label: 'LinkedIn', href: 'https://linkedin.com', id: 'social-linkedin' },
  { label: 'Are.na', href: 'https://are.na', id: 'social-arena' },
] as const;

export const footerColumns = [
  {
    title: 'Studio',
    id: 'footer-studio',
    links: [
      { label: 'Work', href: '#work', id: 'footer-work' },
      { label: 'Expertise', href: '#expertise', id: 'footer-expertise' },
      { label: 'About', href: '#about', id: 'footer-about' },
      { label: 'Contact', href: '#contact', id: 'footer-contact' },
    ],
  },
  {
    title: 'Practice',
    id: 'footer-practice',
    links: [
      { label: 'Architecture reviews', href: '#expertise', id: 'footer-reviews' },
      { label: 'Platform builds', href: '#expertise', id: 'footer-platform' },
      { label: 'Interface systems', href: '#expertise', id: 'footer-interfaces' },
    ],
  },
] as const;
