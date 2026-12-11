export const github = 'https://github.com/saba-io';

export const navItems = [
  { label: 'Works', href: '#work', id: 'nav-work' },
  { label: 'Stack', href: '#expertise', id: 'nav-stack' },
  { label: 'About', href: '#about', id: 'nav-about' },
] as const;

export const projects = {
  flowstate: {
    name: 'Flowstate',
    repo: `${github}/flowstate`,
    live: 'https://saba-io.github.io/flowstate/',
    revision: 'dbb7a7d1a7587a6757b2649c8fef1e2a4fd2927b',
    changes: [
      ['2a7b3d3', 'Manual color spectrum and HSL controls'],
      ['a1fac37', 'Electron builds for Linux and Windows'],
    ],
  },
  portfolio: {
    name: 'Agent-driven portfolio',
    repo: `${github}/super-design-portfolio`,
    live: 'https://saba-io.github.io/super-design-portfolio/',
    changes: [
      ['2ba5f99', 'Synchronize cursors with the typing caret'],
      ['6f7a555', 'Personalize the original portfolio'],
    ],
  },
  c: {
    name: 'C Projects',
    repo: `${github}/C_Projects`,
    revision: '2d0cd721f0c8f83090d1482f18237bfd58bb6108',
    changes: [
      ['1ab9f68', 'Add ATM, calculator, feedback and grade programs'],
      ['2d0cd72', 'Document the student record exercise'],
    ],
  },
} as const;
