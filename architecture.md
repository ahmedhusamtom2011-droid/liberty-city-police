# Liberty City Police — architecture & design

## Stack

- Vite 6 with semantic HTML, vanilla JavaScript, and CSS.
- Static frontend only; no server or database is required for the first release.
- `public/manus-routes.json` declares the homepage route for Webdev.

## Design movement

- **Tactical editorial / command-center brutalism** — 0.62: a disciplined police command interface with restrained utility details, hard edges, and a luminous signal color.
- **Civic modernism** — 0.21: a warmer public-service presentation with civic typography and open spacing.
- **Noir intelligence dossier** — 0.17: a more cinematic, classified-file visual language with high contrast.

The confirmed design direction is the first option.

## Core principles

1. Make authority legible through clear hierarchy, not decoration.
2. Pair operational data cues with human-facing service language.
3. Use restrained motion and generous negative space to keep the interface calm.
4. Keep every action obvious: see the mission, meet command, join the force, make contact.

## Color philosophy

Ink navy and graphite create a night-shift command-room base. Warm ivory keeps the site civic and readable. Signal amber is the ownable brand color: it behaves like a patrol beacon and highlights only decisions, status, and calls to action.

## Layout paradigm

A vertical operational briefing: oversized hero statement, offset command console, horizontal status ticker, then staggered content blocks that feel like clipped field reports rather than a symmetrical card grid.

## Signature elements

- Thin amber rule lines and numbered section markers.
- Shield mark with a four-point star and compact uppercase wordmark.
- Small `LIVE / STATUS / UNIT` labels that make static content feel operational.

## Interaction philosophy

Interactions should feel like opening a secure dispatch panel: fast, direct, and reversible. Navigation collapses into a clear mobile drawer; CTAs scroll to the exact next action; the recruitment form confirms locally without pretending to submit to a backend.

## Animation

Use short 180–420ms transitions with ease-out timing. Reveal hero console elements with a subtle upward fade; use a slow pulse only for the live status dot; avoid looping decorative motion that competes with headings.

## Typography system

Use `Inter` for utility text and body copy, with `Space Grotesk` for display headlines and labels. Uppercase tracking is reserved for navigation, metadata, and section markers. Display headings use tight line-height and occasional italic emphasis for a human, editorial edge.

## Brand essence

**Liberty City Police** is the city’s visible standard of order: a disciplined, transparent force built for people who expect service with backbone. Personality: **vigilant, composed, accountable**.

## Brand voice

Headlines are brief and declarative. CTAs are active and specific. Microcopy is calm, operational, and never theatrical.

- “Keep the city moving.”
- “Your next shift starts here.”

## Wordmark & logo

A compact shield enclosing a four-point star, paired with a two-line wordmark where `LIBERTY CITY` is tracked wide above `POLICE DEPARTMENT`. The mark appears in ivory with an amber signal inset.

## Signature brand color

Signal Amber `#F4B544`.
