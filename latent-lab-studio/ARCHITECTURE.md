# Latent Lab Studio — Complete Architecture & Redesign Plan

This directory (`latent-lab-studio/`) is a self-contained architectural redesign of the Computational Intelligence Milestone 1 website inside `Mo-Bt/Ci_Project`. The original root project files remain completely untouched.

---

## 1. Key Problems Solved from the Original Site

1. **Overwhelming 20-Section Single-Scroll Page**: Replaced with **7 focused Workspace Chapters** (`Overview`, `Vision Labs`, `VAE Model`, `Latent Space`, `Classification`, `Review & Code`, `Full Notebook`), paired with a sticky chapter outline sidebar, guided Previous/Next chapter transitions, and full deep-link hash routing (`#convolution`, `#latent-space`, `#notebook-viewer`, etc.).
2. **Small, Low-Contrast Typography**:
   - Upgraded font pairings to **Plus Jakarta Sans Variable** (display/headings), **Inter Variable** (UI & reading copy), and **JetBrains Mono Variable** (tabular metrics & code).
   - Enforced a strict **18px (`1.125rem`) body copy floor**, **16px (`1rem`) UI controls**, **14px (`0.875rem`) minimum floor** across all captions, badges, tables, and SVG chart axes, and **1.15em–1.26em KaTeX equations**.
   - Added a live **Text Size Switcher (`A` / `A+` / `A++`)** scaling from `1.0×` (18px) to `1.2×` (21.6px) persisted in `localStorage`.
3. **Single-Theme Visual Presentation & Flat Layout**:
   - Engineered a **Dual Theme Engine** (`Dark Obsidian Studio` + `Light Academic Paper`) with a header toggle and pre-paint initialization script in `index.html` to prevent flash of unstyled content.
   - Separated monolithic `styles.css` (1,325 lines) + `experience.css` into five clean stylesheets: `tokens.css`, `base.css`, `layout.css`, `components.css`, `labs.css`.
4. **Static Visuals & Limited Interaction**:
   - Added **Framer Motion** chapter transitions (`AnimatePresence`), shared-element `layoutId` active pill indicators, and animated numeric KPIs (`AnimatedMetric`).
   - Added cursor-reactive **Spotlight Cards** (`usePointerSpotlight`) driven purely by CSS variables (`--mx`, `--my`) with zero React re-renders.
   - Built an interactive **Hero VAE Dataflow Inspector** (6 clickable stages from 64×64 input to downstream probes).
   - Added **Oral Defense Presenter Mode** (`AppShell`, `PreferencesContext`) with centered 1180px layout, larger reading scale, floating bottom-right control bar, and `←`/`→`/`Esc` keyboard navigation.
   - Added a **Multi-Run 6-Curve Overlay** (`ModelChapter`) comparing all 6 controlled VAE runs simultaneously with side-by-side epoch inspection.
   - Built a dedicated **`07 · Full Notebook` Explorer** (`NotebookChapter.tsx` + lazy `public/data/notebook-export.json`) displaying all **53 cells**, execution text outputs, phase/figure filters, and all **18 figures** from `CI_Project_Final12_(1).ipynb`.
   - Added all **15 verified hyperparameter trials** (`milestoneTables.ts`, `ClassificationChapter`) + full 10-column **Table 1.3** (including Training Time, Inference Latency ms/img, and Peak GPU Memory MB).
   - Added **Official Milestone 1 Tables (1.1–1.4)** with 1-click **Copy LaTeX** and **Download CSV**, plus **Oral Defense Q&A** & **Submission Readiness / AI Disclosure** (`ReviewChapter`).
   - Upgraded the **Command Palette (`Ctrl+K` / `/`)** to search chapters, all 23 sections, glossary terms, and live display actions (theme, text scale, presenter mode).

---

## 2. Directory & Module Architecture

```text
latent-lab-studio/
├── ARCHITECTURE.md                  # System architecture blueprint & redesign documentation
├── index.html                       # Theme/scale pre-init script + semantic entry
├── package.json                     # React 19, Vite 6, Framer Motion, KaTeX, Lucide, Variable fonts
├── vite.config.ts                   # Manual vendor/math chunk splitting
├── public/
│   ├── assets/                      # Verified figures, samples, traversal & interpolation frames
│   └── data/                        # latents-meta.json & latents.bin (1,282 × 128 float32)
└── src/
    ├── main.tsx                     # Stylesheet imports & React root
    ├── App.tsx                      # AppShell, chapter router, hash deep-linking & providers
    ├── styles/
    │   ├── tokens.css               # Dual-theme palette, type scale, spacing & scale multipliers
    │   ├── base.css                 # Typography floor, KaTeX scaling, scrollbars, accessibility
    │   ├── layout.css               # Sticky header, chapter tabs, sticky sidebar, mobile drawer
    │   ├── components.css           # Cards, spotlight glow, badges, tables, charts, lightbox, palette
    │   └── labs.css                 # Vision workbench, pixel canvas, conv grid, latent SVG, confusion matrix
    ├── context/
    │   ├── PreferencesContext.tsx   # Theme ('dark'|'light') & TextScale ('standard'|'large'|'xlarge')
    │   ├── LightboxContext.tsx      # Full-screen figure modal state
    │   └── ImageLabProvider.tsx     # Shared local/sample image, resize, normalization & NCHW tensor state
    ├── hooks/
    │   ├── usePlayback.ts           # Sequence animation controller
    │   ├── usePointerSpotlight.ts   # GPU CSS variable spotlight handler
    │   └── useReducedMotion.ts      # Reduced-motion media query hook
    ├── data/
    │   ├── chapters.ts              # 6-chapter metadata & 20-section search/hash map
    │   ├── project.ts               # Verified dataset, 6 VAE runs, classifier metrics, 18 requirements, glossary
    │   ├── architecture.ts          # Pipeline stages & Encoder/Decoder block specs
    │   ├── codeSnippets.ts          # Cell-traced notebook PyTorch/NumPy implementations
    │   └── trainingCurves.json      # 300 recorded epoch metrics across 6 runs
    ├── utils/
    │   ├── assets.ts                # Base-URL-safe asset helper
    │   ├── science.ts               # Output-size arithmetic, 2D conv, BCE, KL, warm-up, interpolation
    │   └── science.test.ts          # Vitest unit tests
    └── components/
        ├── layout/
        │   ├── AppShell.tsx         # Top bar, chapter pills, scale/theme toggles, mobile drawer
        │   ├── ChapterSidebar.tsx   # Sticky section outline & quick actions
        │   ├── ChapterFooterNav.tsx # Guided Previous / Next chapter navigation + footer
        │   └── CommandPalette.tsx   # Global Ctrl+K / '/' search & display actions
        ├── ui/
        │   ├── primitives.tsx       # SectionHeader, SpotlightCard, EvidenceBadge, CodeBlock, MathFormula, FigureCard
        │   ├── FigureLightbox.tsx   # Zoomable figure modal
        │   └── Charts.tsx           # High-legibility SVG LineChart & BarChart (13-14px labels)
        ├── chapters/
        │   ├── OverviewChapter.tsx        # Thesis, interactive VAE flow, verdict bento, pipeline, dataset
        │   ├── LabsChapter.tsx            # Unified Vision Workbench + 3 interactive labs
        │   ├── ModelChapter.tsx           # Architecture blueprint, ELBO/β-VAE math studio, training curves
        │   ├── LatentChapter.tsx          # 6-run matrix, 1,282-pt t-SNE + μ inspector, traversal & interpolation
        │   ├── ClassificationChapter.tsx  # Benchmarks, decision explorer, label efficiency, 10×10 heatmap
        │   └── ReviewChapter.tsx          # 18-requirement audit, notebook code explorer, glossary
        └── labs/
            ├── VisionWorkbenchBar.tsx     # Shared drag/drop uploader + sample switcher
            ├── PixelInspectorLab.tsx      # 64×64 pixel loupe, RGB/Gray channels & 7×7 patch
            ├── PreprocessingLab.tsx       # Live NCHW/NHWC tensor shape & memory explorer
            └── ConvolutionLab.tsx         # Editable 2D kernel, stride, padding & animated arithmetic
```

---

## 3. Scientific Integrity Guarantees

Every scientific metric, confusion matrix count, training curve point, 1,282-point `latents.bin` embedding, and requirement status matches Team T09's executed final Milestone 1 notebook (`CI_Project_Final12_(1).ipynb`) without fabricating metrics or pretending live checkpoint inference exists.
