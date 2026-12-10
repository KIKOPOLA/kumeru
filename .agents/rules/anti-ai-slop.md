---
trigger: always_on
description: Anti-AI-Slop rule (from pbakaus/impeccable & petergyang/no-ai-slop) - prevents generic AI-looking UI design and robotic copywriting.
---

# Anti-AI-Slop Rule

Every UI and piece of copy in this project must look and read like it was crafted by a human designer and writer, never generated from generic AI defaults.

## UI & Visual Anti-Slop (Craft Floor)
- **No generic AI scaffolds:** Avoid repetitive same-size "icon + heading + text" card grids, nested cards, unnecessary eyebrow/kicker labels above headings, decorative section numbers (`01 / 02 / 03`), and hero-metric templates unless genuinely required.
- **No surface clichés:** Avoid gradient text, decorative glassmorphism/blur, one-sided colored accent bars on rounded cards, zero-offset neon glow halos, and emoji/unicode glyphs used in place of a real icon system.
- **Typography & spacing:** Keep body line length readable (`65–75ch`), clear hierarchy, more space above a heading than below it, and intentional font choices rather than unstyled defaults.
- **Real states & accessibility:** Always handle hover, focus-visible, disabled, loading, error, and empty states. Ensure body/placeholder contrast ≥ 4.5:1 and large text ≥ 3:1.
- **Elevation once:** Pick either a crisp border OR a subtle offset shadow — not a 1px border plus a heavy soft shadow ("ghost card").

## Copywriting Anti-Slop
- **Be specific and concrete:** Use real facts, actions, and clear labels instead of generic marketing fluff.
- **Cut AI buzzwords:** Never use cliché AI words/phrases (*delve, foster, leverage, utilize, streamline, robust, cutting-edge, paradigm shift, game changer, elevate, supercharge, harness, "It's not just X, it's Y"*, throat-clearing openers, or emoji spam in headings).
- **Direct UX copy:** Controls name their exact action; error messages explain what failed and how to recover.
