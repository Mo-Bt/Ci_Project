# Product Redesign & Architecture Plan

## Goal

Transform the existing application from a functional scientific demo into a clear, professional, readable research workspace without changing the evidence, experimental results, or Milestone 1 scope.

## Audit findings

- The 15px base font and many 10–12px labels are too small for long-form technical reading.
- The top navigation exposes only 7 of 20 sections; the overall learning journey is difficult to understand.
- Repeated card grids make sections visually indistinguishable and weaken hierarchy.
- The hero presents the topic clearly but does not immediately answer the research question.
- Interactions work, but feedback, transitions, keyboard model, and empty/loading states are inconsistent.
- Chart and table typography is compact; mobile users must scroll wide technical content.
- Section files and the stylesheet have grown into long mixed-responsibility files.
- There is no global command search, reading-size control, chapter structure, or architecture documentation.

## Target experience

An editorial scientific workspace with:

- A persistent grouped chapter sidebar on desktop and a full drawer on mobile.
- A command palette for sections and glossary terms (`Ctrl/Cmd + K`).
- Three reading sizes with persisted preference and larger defaults.
- Public Sans for body copy, Manrope for headings/interface, Source Serif 4 for narrative accents, and JetBrains Mono for code/data.
- Five clear chapters: Frame, Learn, Analyze, Classify, Verify.
- Standard section introductions, evidence labels, source references, and interpretation notes.
- A hero that states the short answer before the reader starts the journey.
- Purposeful motion: chapter reveals, chart drawing, bar growth, active navigation transitions, command-palette animation, and reduced-motion fallbacks.
- Larger touch targets, stronger focus states, better contrast, and responsive technical tables.

## Architecture changes

### Shell

- `components/shell/AppShell.tsx`: application frame and preference provider.
- `components/shell/Navigation.tsx`: desktop sidebar, mobile drawer, scroll-spy, reading progress.
- `components/shell/CommandPalette.tsx`: keyboard-accessible global search.
- `components/shell/ReadingTools.tsx`: text-size controls, back-to-top, progress indicator.
- `data/navigation.ts`: single source of truth for sections, chapters, icons, and descriptions.

### Design system

- `styles/tokens.css`: color, typography, spacing, radius, shadow, motion tokens.
- `styles/base.css`: reset, readable typography, focus, utilities.
- `styles/shell.css`: sidebar, topbar, command palette, chapter markers.
- `styles/components.css`: buttons, cards, badges, tables, code, charts, forms.
- `styles/sections.css`: section-specific editorial layouts.
- `styles/labs.css`: image, tensor, preprocessing, convolution labs.
- `styles/responsive.css`: responsive and reduced-motion behavior.
- `styles.css`: ordered import entry point.

### Shared content components

- `Section`: standardized chapter/eyebrow/title/summary/source header and reveal behavior.
- `ChapterMarker`: narrative transition between the five parts.
- `Insight`: interpretation or takeaway block.
- `MetricCard`: consistent measured-result presentation.
- `SourceRef`: traceable notebook-cell reference.
- `FigureCard`: recorded-figure wrapper with provenance and limitations.

### Interaction quality

- Proper tab keyboard behavior and ARIA relationships.
- Copy feedback, command search, section search, font-size persistence, and visible active states.
- Chart draw/grow motion and readable tooltips.
- Better loading, empty, unavailable, and error states.
- Stronger mobile navigation and overflow handling.

### Code quality

- Format the entire TypeScript/React codebase with Prettier.
- Keep scientific calculations pure and tested.
- Keep data separate from presentation.
- Preserve lazy section bundles and local-only assets.
- Expand Playwright coverage for the new shell and interactions.

## Implementation phases

1. **Foundation** — fonts, tokens, readable type scale, shell layout, navigation data.
2. **Navigation & tools** — sidebar, command palette, reading-size control, progress, chapter markers.
3. **Editorial components** — section headers, insights, metric cards, source references, figure cards.
4. **Section polish** — hero answer, clearer data storytelling, larger charts/tables, improved labs.
5. **Motion & accessibility** — reveals, chart animation, keyboard model, focus, reduced motion.
6. **Validation** — lint, typecheck, unit tests, production build, desktop/mobile browser tests, visual inspection.
7. **Documentation** — architecture, design system, README, change summary, Git delivery.

## Non-negotiable constraints

- Do not alter recorded results or invent missing artifacts.
- Keep actual implementation, recorded output, educational simulation, unavailable data, and unverifiable claims distinct.
- Keep all 20 required sections in their existing order.
- Keep Milestone 2 material excluded.
- Keep ImageNet data, credentials, private paths, and checkpoints out of Git.
- Work only on `arena/4105c8a3-ci-project`.

## Delivery status

Implemented:

- Five-chapter navigation model covering all 20 sections in their original order.
- Persistent/collapsible desktop sidebar, grouped mobile drawer, scroll spy, and reading progress.
- Keyboard-accessible command palette with section and glossary search.
- Persisted compact/default/large reading sizes and sidebar preference.
- Editorial hero with the measured short answer and clearly qualified comparisons.
- Modular token-based design system and locally bundled readable fonts.
- Larger charts, tables, controls, and technical layouts with internal scrolling on narrow screens.
- Focus-trapped dialogs, keyboard tab navigation, reduced-motion support, and improved empty/error states.
- Scientific calculation purity fix for oversized-image rejection.
- Dependency upgrades to Vite 8, Vitest 5, and KaTeX 0.19; audit reports zero vulnerabilities.

Validation: lint, typecheck, seven scientific unit tests, production build, and six Playwright desktop/mobile tests pass. Desktop and mobile screenshots are captured during browser validation.
