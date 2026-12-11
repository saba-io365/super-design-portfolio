export const studio = {
  name: 'Sabareesh M',
  legal: 'Sabareesh M',
  email: 'https://github.com/saba-io',
  phone: '',
  location: 'Tamil Nadu, India',
  descriptor: 'Independent developer',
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
    title: 'Software development',
    description:
      'I build programs and explore how software works under the hood.',
    tags: ['C', 'Python', 'Java'],
    id: 'cap-architecture',
  },
  {
    index: '02',
    title: 'Artificial intelligence',
    description:
      'I experiment with local language models, inference and autonomous agents.',
    tags: ['GGUF', 'Agents', 'Inference'],
    id: 'cap-intelligence',
  },
  {
    index: '03',
    title: 'Developer tools',
    description:
      'I use Linux, Git and automated builds to develop and ship my projects.',
    tags: ['Linux', 'Git', 'GitHub Actions'],
    id: 'cap-platform',
  },
  {
    index: '04',
    title: 'Creative development',
    description:
      'I build interactive websites and experiment with graphics and motion.',
    tags: ['React', 'WebGL', 'GSAP'],
    id: 'cap-interface',
  },
] as const;

export const projects = [
  { id: 'flowstate', name: 'Flowstate', kicker: 'Interactive graphics', summary: 'A WebGL fluid simulation with desktop hover, mobile multi-touch and manual colour controls.', role: 'Development', stack: 'JavaScript · WebGL · Electron', year: '2026', status: 'Personal project', stats: ['Multi-touch', 'Colour controls', 'Desktop and mobile'], layout: 'text-first', href: 'https://saba-io.github.io/flowstate/', repo: 'https://github.com/saba-io/flowstate' },
  { id: 'portfolio', name: 'Agentic portfolio', kicker: 'Creative development', summary: 'Simulated agents construct this interface, typing text and following the live caret.', role: 'Development', stack: 'React · TypeScript · Canvas', year: '2026', status: 'Personal project', stats: ['Live caret tracking', 'Responsive layout', 'Replay'], layout: 'preview-first', href: 'https://saba-io.github.io/super-design-portfolio/', repo: 'https://github.com/saba-io/super-design-portfolio' },
] as const;

export const socials = [
  { label: 'GitHub', href: 'https://github.com/saba-io', id: 'social-github' },
] as const;

export const footerColumns = [
  {
    title: 'Portfolio',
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
      { label: 'Software development', href: '#expertise', id: 'footer-reviews' },
      { label: 'Developer tools', href: '#expertise', id: 'footer-platform' },
      { label: 'Creative development', href: '#expertise', id: 'footer-interfaces' },
    ],
  },
] as const;
