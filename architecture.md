# Liberty City Police — architecture & design

## Stack

- Vite 6 with semantic HTML, vanilla JavaScript, and CSS.
- Vite frontend served through an Express 5 runtime with a managed MySQL database for users, reports, and department configuration.
- The server exposes JSON endpoints for registration, login, approval polling, admin approval, user heartbeats, dashboard aggregation, and detailed report creation; the browser keeps only a short-lived local session marker.
- `public/manus-routes.json` declares the homepage route for Webdev.

## Design movement

- **Liberty City command-center minimalism** — 0.62: a disciplined police command interface with restrained utility details, hard edges, and a luminous signal color.
- **Civic modernism** — 0.21: a warmer public-service presentation with civic typography and open spacing.
- **Noir intelligence dossier** — 0.17: a more cinematic, classified-file visual language with high contrast.

The confirmed design direction is the first option.

## Core principles

1. Make authority legible through clear hierarchy, not decoration.
2. Pair operational data cues with human-facing service language.
3. Use restrained motion and generous negative space to keep the interface calm.
4. Keep every action obvious: see the mission, meet command, join the force, make contact.

## Color philosophy

Ink navy and graphite create a night-shift command-room base. Cool ivory keeps the site civic and readable. Signal blue is the ownable brand color: it behaves like a patrol beacon and highlights only decisions, status, and calls to action.

## Layout paradigm

A focused command-portal split: centered police wordmark at the top, mission statement on one side, secure login on the other, and a restrained footer. On mobile, the two columns stack into a single calm intake flow.

## Signature elements

- Thin Liberty-blue rule line and numbered top marker.
- Compact police wordmark with an Arabic command subtitle.
- Small status labels, account-role mapping, and security note that make the portal feel operational.

## Interaction philosophy

Interactions should feel like opening a secure dispatch panel: fast, direct, and reversible. Login records a live activity heartbeat, new personnel wait in an approval queue, approved applicants enter automatically, and report creation confirms only after the detailed record is persisted.

## Animation

Use short 180–420ms transitions with ease-out timing. Reveal hero console elements with a subtle upward fade; use a slow pulse only for the live status dot; avoid looping decorative motion that competes with headings.

## Typography system

Use `Inter` for utility text and body copy, with `Space Grotesk` for display headlines and labels. Uppercase tracking is reserved for the wordmark, metadata, account aliases, and section markers. Display headings use tight line-height and occasional italic emphasis for a human, editorial edge.

## Brand essence

**Liberty City Police** is the city’s visible standard of order: a disciplined, transparent force built for people who expect service with backbone. Personality: **vigilant, composed, accountable**.

## Brand voice

Headlines are brief and declarative. CTAs are active and specific. Microcopy is calm, operational, and never theatrical.

- “Keep the city moving.”
- “Your next shift starts here.”

## Wordmark & logo

A compact shield enclosing a four-point star, paired with a two-line wordmark where `LIBERTY CITY` is tracked wide above `POLICE DEPARTMENT`. The mark appears in ivory with a Liberty-blue signal inset.

## Signature brand color

Liberty Blue `#3F8CFF`.
