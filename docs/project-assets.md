# Project previews

| Asset | Dimensions | Provenance |
| --- | --- | --- |
| `public/projects/flowstate-live-desktop.webp` | 1440 × 900 (8:5) | Owner-provided Flowstate capture, `flowstate-pc.png` |
| `public/projects/flowstate-live-mobile.webp` | 390 × 844 | Owner-provided Flowstate capture, `flowstate-mobile.png` |
| C grade report | Responsive HTML | Two runs of `STDGRADE.c` compiled with Clang on Android after correcting `nprintf` to `printf` in a temporary copy |
| Portfolio architecture | Responsive HTML | The registry, typing, scheduler and canvas paths in this repository |

Both screenshots were encoded as WebP at their original dimensions. The desktop capture appears in the project preview and opens first in the gallery. Visitors can choose the mobile capture in the gallery or open the live preview separately.

## Capture slots

| Filename under `public/projects/` | Dimensions | Capture brief |
| --- | --- | --- |
| `portfolio-construction-desktop.webp` | 1366 × 768 | Start a replay and capture the hero with a cursor at the visible source editor caret. |
| `portfolio-construction-mobile.webp` | 780 × 1688 (195:422) | Start a replay on Android Chrome. Capture the uninterrupted name and the source editor while a cursor follows its caret. |

MotionWall remains a private project.

## Type and marks

The About section displays the full owner-provided illustration at `public/brand/about-illustration.webp`.

The navbar, entrance, hero, footer and favicon share `public/brand/sm.svg`, using the owner-approved SM paths and RGB spectrum.

Space Grotesk and JetBrains Mono are bundled Latin WOFF2 files with their SIL Open Font License notices in `public/fonts/`. The technology marks are from [Simple Icons 14.15.0](https://github.com/simple-icons/simple-icons/tree/14.15.0) and are tinted for this site. View the accompanying license in `public/marks/`. The Flowstate derivation and GLSL excerpt retain the upstream MIT notice in `public/projects/`.

## Agent cursor

The agents use a Canvas path drawn from the supplied cursor reference. The renderer applies a dark center, a layered rim and each agent’s assigned color locally.
