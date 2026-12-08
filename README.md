# Kingtech Solutions — Landing Page

An interactive, heavily‑animated marketing homepage for **Kingtech Solutions**, built pixel‑faithfully from the Figma reference (content and colour scheme) with an original, motion‑rich structure.

## Stack
- **HTML + CSS + vanilla JavaScript** — no build step, no framework.
- **Zero runtime dependencies** — the animation engine is hand‑written (no GSAP/Lenis CDN), so the page is fully self‑contained and works offline.
- **Inter** (Google Fonts) for type, **JetBrains Mono** for code UI.

## Features
- Floating **glassmorphism header** — centred, rounded, inset from the edges; shrinks on scroll; mobile burger menu.
- Hero with masked line‑by‑line headline reveal, a living cluster of floating "dev windows" (ambient float + mouse parallax + code typing).
- Scroll‑reveal engine (IntersectionObserver) with staggered groups.
- Animated six‑stage **process timeline** (progress line draws in, nodes activate on scroll).
- Dark **AI & Data** section with a looping data→outcome pipeline highlight.
- Interactive **Technology tabs**, **testimonial spotlight slider**, and **FAQ accordion**.
- Custom cursor, magnetic buttons, 3D card tilt, scroll‑progress bar.
- Fully responsive (desktop / tablet / mobile) and respects `prefers-reduced-motion`.

## Structure
```
index.html        # all sections + content
css/styles.css    # design system + sections + responsive
js/main.js        # animation engine + interactions
```

## Run
Open `index.html` in a browser, or serve the folder:
```bash
python3 -m http.server 8000
```

## Colour tokens (from Figma)
| Role | Hex |
|---|---|
| Accent | `#ff5b1a` |
| Ink | `#111111` |
| Muted | `#666660` |
| Border | `#e5dfd6` |
| Backgrounds | `#faf7f2` · `#f3eee5` · `#fff6ed` · `#111` (dark) |

> Note: FAQ answers were authored to match the site's content (the Figma file ships the FAQ as collapsed accordions with no answer text). Technology tabs beyond *Frontend* were populated with sensible stacks for interactivity. A few short lines truncated in the Figma metadata export were completed faithfully from context.
