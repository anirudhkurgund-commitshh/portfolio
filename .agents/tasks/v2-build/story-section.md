# Story Section — Implementation Report

**File modified:** `d:\website\v2\components\sections\AboutSection.tsx`  
**Date:** 2025-07-16  
**Build result:** ✅ PASS — `npm run build` completed with 0 errors, 0 new warnings.

---

## What Changed

The previous `AboutSection` used a two-column editorial layout (portrait photo left, pull-quote + bio paragraphs right) with four distinct `useRef` elements (`photoRef`, `quoteRef`, `linesRef`, `taglineRef`) and standard `gsap.from` reveal animations.

The new implementation is a single-column **narrative storytelling scroll** — nine sentences rendered as individual blocks, each revealing on scroll with a clip-path wipe animation. Lucide icons accompany seven of the nine sentences with per-icon CSS keyframe animations.

Preserved from the original:
- `data-env="cosmic"` on the section element
- `backgroundColor: "#171322"`
- `#A78BFA` accent colour (all references to `rgba(167,139,250,...)`)
- All `var(--font-mono)`, `var(--font-display)` font variables
- `registerGSAP()` call and `gsap.matchMedia` reduced-motion handling
- `gsap.context` with proper cleanup via `ctx.revert()`

---

## GSAP Animation Structure

```
useEffect → registerGSAP()
  └─ gsap.context(sectionRef)
       └─ gsap.matchMedia()
            ├─ "(prefers-reduced-motion: no-preference)"
            │    └─ forEach sentenceRef:
            │         ├─ .sentence-text  → gsap.fromTo clipPath "inset(0 100% 0 0)" → "inset(0 0% 0 0)"
            │         │   duration 0.9s, ease power2.out, ScrollTrigger start "top 85%", once: true
            │         └─ .sentence-icon  → gsap.fromTo opacity 0→1, y 10→0
            │             duration 0.6s, delay 0.3s, same ScrollTrigger
            └─ "(prefers-reduced-motion: reduce)"
                 └─ forEach sentenceRef:
                      ├─ gsap.set .sentence-text → clipPath inset(0 0% 0 0), opacity 1
                      └─ gsap.set .sentence-icon → opacity 1, y 0
```

Each sentence block has its own independent `ScrollTrigger` with `once: true`, so they fire individually as the user scrolls rather than all at once.

---

## Icon-to-Sentence Mapping

| Sentence | Text (excerpt) | Icon | Side | CSS Animation |
|----------|---------------|------|------|---------------|
| s1 | "I am Anirudh Kurgund." | — | — | — |
| s2 | "A Computer Science student…" | — | — | — |
| s3 | "I build things — apps, platforms, ideas." | `Hammer` | left | `bounce-hammer` 2s |
| s4 | "NexLedger — a finance app…" | `Wallet` | right | `float-wallet` 3s |
| s5 | "Then came Sutra…" | `Building2` | left | `pulse-building` 3s |
| s6 | "I am curious about almost everything…" | `Lightbulb` | right | `glow-lightbulb` 2.5s |
| s7 | "I learn by building. I think by shipping." | `Code2` | left | `wobble-code` 2s |
| s8 | "Beyond the screen — I explore." | `Compass` | right | `spin-compass` 8s linear |
| s9 | "This is the beginning." | `Rocket` | left | `drift-rocket` 3s |

Side alternates left/right to create visual rhythm. All icon animations are disabled under `prefers-reduced-motion: reduce`.

---

## Accent Word Highlighting

Seven sentences carry a `highlight` string. `renderText()` splits the sentence at the first occurrence and wraps it in `<span class="accent-word">`, which applies `color: #A78BFA` and a delayed underline transition.

---

## Build Command & Result

```
cd d:\website\v2
npm run build
```

Output summary:
- ✓ Compiled successfully
- ✓ Linting and checking validity of types
- ✓ Generating static pages (48/48)
- ✓ Collecting build traces
- ✓ Finalizing page optimization

Pre-existing ESLint warning (not introduced by this change):  
`./app/admin/dashboard/page.tsx` — `Image elements must have an alt prop`

Exit code: 0
