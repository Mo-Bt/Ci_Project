# Latent Lab — ImageNet Representations without Labels

A complete single-page **Computational Intelligence · Milestone 1** scientific learning website built from the supplied notebook, its recorded outputs, and the official project description.

The central question is:

> Can a VAE learn useful ImageNet representations without class labels, and how useful are they for classification compared with supervised learning?

The application distinguishes **actual implementation**, **recorded experimental results**, **educational browser calculations**, **illustrative notebook figures**, **unavailable artifacts**, and **unverifiable claims** throughout the interface.

---

## Run locally

Requirements: Node.js 22.12+ and npm (matching the current Vite/Vitest toolchain).

```bash
npm install
npm run dev
```

Open the URL printed by Vite. The development server binds to `0.0.0.0` and accepts Arena preview hosts.

Production:

```bash
npm run build
npm run preview
```

The static production output is written to `dist/`.

### Validation commands

```bash
npm run lint       # ESLint 9, TypeScript rules, React Hooks rules
npm run typecheck  # TypeScript project build, no emitted JS
npm test           # Vitest scientific calculation tests
npm run build      # TypeScript + Vite production build
```

Browser tests:

```bash
npx playwright install chromium
npm run test:ui
```

`playwright.config.ts` starts Vite on port 4173 and runs desktop/mobile interaction checks. Set `CHROMIUM_PATH` if using an existing Chromium executable.

---

## Experience refresh (December 2026)

The current experience includes an evidence-first research snapshot immediately below the hero and a searchable command palette. Use **Ctrl/Cmd + K** or **/** to search all 20 sections, labs, and technical topics; use the arrow keys and Enter to navigate. The visual system adds a higher-contrast teal/blue palette, clearer reading rhythm, responsive summary cards, and refined focus states while retaining the original evidence labels and scientific content.

## Application architecture

- **React 19 + TypeScript + Vite 8** single-page application, with Vitest 5 for scientific tests.
- **Central evidence data** in `src/data/project.ts`: dataset, six VAE runs, classifier metrics, confusion matrix, requirement assessments, and glossary.
- **Traceable architecture metadata** in `src/data/architecture.ts` and notebook snippets in `src/data/codeSnippets.ts`.
- **Recorded training histories** in `src/data/trainingCurves.json`; no curve values are synthesized.
- **Scientific utilities** in `src/utils/science.ts`: output-size arithmetic, float32 cross-correlation, BCE, Gaussian KL, interpolation, warm-up, and formatting.
- **Research workspace shell** in `components/shell/`: persistent five-chapter sidebar, mobile drawer, scroll spy, reading progress, command palette, and persisted reading-size/sidebar preferences.
- **Canonical navigation model** in `data/navigation.ts`: all 20 section IDs, five chapter definitions, descriptions, and icon metadata in one place.
- **Shared image-lab state** in `ImageLabProvider.tsx`: one selected image drives pixel inspection, preprocessing, tensor layout conversion, and the convolution playground.
- **Real local image processing** with Canvas 2D: decode, resize to 64×64, flip preview, RGB/channel inspection, `/255` normalization, and planar NCHW conversion.
- **SVG charts and scatter plots** avoid a heavyweight chart runtime. The latent plot renders 1,282 recorded points and supports class filtering and point selection.
- **Lazy-loaded section bundles**, lazy-loaded images, local-only assets, and no runtime model download.
- **Accessibility**: semantic sections, skip link, keyboard-operable tabs, visible focus, ARIA labels/states, focus-trapped dialogs, Escape-to-close overlays, 44px-class touch targets, responsive layouts, and reduced-motion CSS.
- **Readable typography**: locally bundled Public Sans (body), Manrope (display/interface), Source Serif 4 (editorial accents), and JetBrains Mono (code/data), with three persisted reading sizes.
- **Modular design system**: ordered CSS modules for tokens, base typography, shell, components, sections, labs, and responsive behavior.
- **Evidence badges and callouts** are part of the content model, not decorative labels.

### Main source layout

```text
src/
  App.tsx                       section composition and lazy boundaries
  main.tsx                      React entry point
  styles.css                    ordered stylesheet entry point
  styles/                       tokens, base, shell, components, sections, labs, responsive
  components/
    charts.tsx                  SVG line/bar charts
    ui.tsx                      sections, badges, math, code, playback controls
    shell/                      workspace navigation, dialogs, chapter markers
    labs/
      ImageLabProvider.tsx      shared local image/tensor state
      ImageExplorer.tsx         pixel, tensor, preprocessing, convolution sections
      ConvolutionLab.tsx        interactive kernel/stride/padding playground
    sections/
      Overview.tsx              hero, research answer, pipeline, dataset, footer
      Model.tsx                 architecture, VAE math, training
      Latent.tsx                experiments, latent space, traversal, interpolation
      Classification.tsx        encoder comparison, demo, label efficiency, evaluation
      Review.tsx                requirements, code explorer, glossary
  data/                        structured notebook evidence and metadata
  hooks/                       reveal, reduced-motion, playback, persisted preferences
  utils/                       scientific calculations and tests
public/
  assets/figures/              recorded notebook figures
  assets/samples/              small crops of recorded notebook samples
  assets/traversal/            14 recorded traversal frames
  assets/interpolation/        29 recorded interpolation frames
  data/latents.bin             1,282 × 128 float32 posterior means
  data/latents-meta.json       coordinates, labels, variance, hashes, caveats
scripts/
  extract_notebook_assets.py   reproducible notebook-figure extraction
  build_latent_data.py         reproducible browser latent-data builder
tests/app.spec.ts              Playwright interaction/responsiveness checks
```

---

## Implemented sections

All 20 required sections appear in order:

1. Hero and research question
2. Clickable nine-stage project pipeline
3. Dataset and class explorer
4. Local image, pixel, RGB, and tensor lab
5. Preprocessing lab with real NHWC↔NCHW conversion
6. CNN convolution playground with editable kernels, stride, padding, bias, playback, and exact operation readout
7. Actual VAE architecture explorer
8. VAE mathematics and loss lab
9. Training explorer with all six recorded histories and warm-up schedule
10. Six-experiment dashboard
11. Latent-space explorer with 1,282 recorded t-SNE coordinates
12. Latent traversal player for notebook dims 36 and 67
13. Latent interpolation player for three recorded class pairs
14. Encoder/classification-method comparison
15. Honest recorded-prediction/confusion demo
16. Label-efficiency lab using measured 10% and 100% budgets only
17. Evaluation dashboard with interactive confusion matrix and derived precision/recall/F1
18. Requirements coverage matrix
19. Searchable, expandable, cell-traceable code explorer
20. Searchable technical glossary

The workspace opens with the measured short answer: fine-tuning reaches 66.3% mean TEST accuracy versus 72.0% for the supervised baseline, while a frozen linear probe reaches 37.6%. The best individual project-trained classifier remains the supervised baseline at 73.2%.

Interactions include upload and drag/drop, pixel selection, channel toggles, tensor layout/batch controls, kernel editing, stride/padding movement, animation play/pause/reverse/reset/step, posterior sampling controls, β and warm-up controls, epoch scrubbing, chart inspection, class filtering, latent point selection, classifier selection, matrix exploration, requirement filtering, code search/expansion, glossary search, command-palette navigation, chapter progress, reading-size controls, collapsible desktop navigation, and a grouped mobile chapter drawer.

---

## Actual implementation and recorded findings

### Dataset

- Images: `(13318, 64, 64, 3)` `uint8`
- Labels: `(13318,)`
- TRAIN / VAL / TEST: **11,536 / 1,282 / 500**
- Ten classes: partridge, cocker spaniel, Sussex spaniel, cicada, dragonfly, boathouse, paintbrush, pirate, wing, French loaf.
- VAL has 130 images/class except pirate (112); official TEST has 50/class.

### VAE and objective

- NHWC uint8 → NCHW float32, divided by 255.
- Encoder channels: `3 → 64 → 128 → 256 → 512`; four stride-2 stages; spatial `64 → 32 → 16 → 8 → 4`; flatten to 8,192.
- Mean and log-variance heads: `8192 → latent_dim`; log-variance clamped to `[-10, 10]`.
- Reparameterization: `z = μ + exp(0.5 logvar) ⊙ ε`.
- Decoder: latent → 8,192, nearest-neighbor ×2 residual stages, final nearest ×2 + 3×3 convolution + sigmoid.
- BCE uses `reduction="sum" / n`; KL is summed over latent dimensions and divided by `n`. Both are **per image**.
- Total objective: reconstruction + β × KL.
- VAL negative ELBO always uses β=1 for model selection.

### Six VAE runs

| Run              | Latent |   β | Warm-up | Final VAL −ELBO |  VAL MSE |     VAL KL |
| ---------------- | -----: | --: | ------: | --------------: | -------: | ---------: |
| `exp1_baseline`  |    128 |   1 |      no | **7073.881686** | 0.010946 | 105.031268 |
| `exp2_latent32`  |     32 |   1 |      no |     7471.952494 | 0.016486 |  73.620967 |
| `exp3_latent256` |    256 |   1 |      no |     7078.550201 | 0.011247 | 103.359003 |
| `exp4_beta0.5`   |    128 | 0.5 |      no |     7081.549367 | 0.009563 | 159.845367 |
| `exp5_beta4`     |    128 |   4 |      no |     7162.741676 | 0.015674 |  40.843789 |
| `exp6_warmup`    |    128 |   1 |     yes |     7089.250821 | 0.010999 | 108.519326 |

`exp1_baseline` is selected by lowest final VAL negative ELBO. It has **15,287,619 parameters** and **128/128 active units**. The earlier 10-epoch notebook table selected `exp6_warmup`; the website keeps that stale intermediate result separate from the final 50-epoch selection.

### Classification

Mean ± standard deviation over seeds 0/1/2:

| Method                         | Labels | TEST accuracy | TEST macro-F1 |
| ------------------------------ | -----: | ------------: | ------------: |
| Linear probe                   |   100% | 0.376 ± 0.014 | 0.374 ± 0.015 |
| MLP probe                      |   100% | 0.460 ± 0.014 | 0.460 ± 0.013 |
| Fine-tuned encoder             |   100% | 0.663 ± 0.025 | 0.666 ± 0.024 |
| Supervised baseline            |   100% | 0.720 ± 0.016 | 0.721 ± 0.016 |
| Pretrained ResNet-18 reference |   100% | 0.924 ± 0.000 | 0.924 ± 0.000 |
| Linear probe                   |    10% | 0.328 ± 0.010 | 0.326 ± 0.009 |
| MLP probe                      |    10% | 0.353 ± 0.021 | 0.350 ± 0.018 |
| Fine-tuned encoder             |    10% | 0.428 ± 0.025 | 0.425 ± 0.023 |
| Supervised baseline            |    10% | 0.442 ± 0.032 | 0.439 ± 0.034 |

The pretrained reference is an upper reference only; its VAL score is withheld because ImageNet pretraining overlaps the evaluation data.

The best project-trained classifier is the **supervised baseline, 100% labels, seed 1**, selected by mean VAL macro-F1. Its recorded TEST accuracy/macro-F1 are **0.732/0.732**, with **366/500** correct predictions.

**Answer:** the VAE learns measurable semantic signal—a frozen linear probe reaches 0.374 TEST macro-F1—but it does not match supervised training. Fine-tuning reaches 0.666 versus 0.721 for the supervised baseline at 100% labels. At 10% labels, the notebook treats fine-tuning and supervised performance as a tie under its stated seed-spread criterion.

---

## Inference and artifact handling

### What really runs in the browser

- Local image decoding, resizing, flipping, RGB/channel display, pixel inspection, `/255` normalization, and NCHW/NHWC memory conversion.
- Exact scalar convolution arithmetic for the selected image crop.
- Exact BCE/KL/reparameterization/warm-up arithmetic for user-controlled educational examples.
- Exact precision/recall/F1 and label-budget arithmetic derived from recorded aggregate results.
- Interactive exploration of recorded coordinates, latent vectors, figures, and animation frames.

### What is deliberately not claimed

No usable, hash-verified VAE or classifier checkpoint is included. The website **does not** run a trained encoder/decoder, does not download a model at runtime, and does not fabricate class probabilities for uploaded images.

The classification demo replays **aggregate recorded confusion counts**, not individual image predictions. Traversal and interpolation sections play **recorded notebook decoder frames**, not live model output. Educational calculations are explicitly labeled as simulations or reimplementations.

### Latent export caveat

The browser includes a compact conversion of the downloaded `val_mu.npy` and recorded t-SNE CSV:

- `1,282 × 128` float32 posterior means
- 1,282 recorded 2D coordinates and labels
- Source SHA-256 hashes in `latents-meta.json`

The notebook reports top active dimensions **[36, 67]** with variances **1.65646, 1.58572**. The downloaded `val_mu.npy` and `mu_var.npy` agree with each other on top dimensions **[63, 88]** with variances **3.48088, 3.44627**. No checkpoint manifest resolves the discrepancy. The coordinate/vector join is by export row order and is labeled as such. Traversal frames remain the notebook's dims 36/67 and are not regenerated from the downloaded matrix.

### Unavailable or unverifiable artifacts

- Raw ImageNet subset builder and conversion/rejection log
- Original ImageNet arrays and split-index files
- Usable/hash-verified VAE or classifier checkpoints
- Per-class TRAIN counts
- Per-epoch VAL BCE/KL exports
- VAL reconstruction figure referenced by the implementation
- Checkpoint hash CSV and complete run-record artifacts
- Per-image prediction records and filenames
- Contribution report and final report submission

These are disclosed in the requirements section and README rather than invented.

---

## Data, privacy, and scope

- The connected Google Drive was used **read-only** for retrieval.
- No ImageNet dataset, checkpoint, credential, private absolute path, or unrelated Drive file is committed.
- Public sample images are small crops of figures already embedded in the supplied notebook.
- `.research/`, `google_drive/`, `dist/`, browser reports, dependency folders, model files, and dataset arrays are ignored by Git.
- Notebook code shown in the website generalizes environment-specific paths.
- This delivery is **Milestone 1 only**. It contains no GAN, VAE-GAN, five-optimizer study, synthetic augmentation, synthetic-data ratio, or advanced Milestone 2 classifier material.

---

## Validation results

Validated in the delivery workspace:

| Check                         | Result                                                             |
| ----------------------------- | ------------------------------------------------------------------ |
| `npm run lint`                | Passed, no errors or warnings                                      |
| `npm run typecheck`           | Passed                                                             |
| `npm test`                    | Passed — 1 file, 7 scientific tests                                |
| `npm run build`               | Passed — Vite production build                                     |
| Production preview smoke test | Passed — 20 sections, no runtime errors, no broken images          |
| `npm run test:ui`             | Passed — 4 Playwright tests                                        |
| Desktop browser inspection    | 1440×1000; all 20 sections rendered                                |
| Mobile browser inspection     | 390×844; menu/navigation usable; no page-level horizontal overflow |
| Runtime errors                | No page errors or console errors in the section-rendering test     |
| Image loading                 | No broken images after scrolling all sections                      |

Browser checks cover section order/rendering, pipeline selection, upload and pixel inspection, channel toggles, preprocessing layout/flip state, convolution movement, VAE loss controls, training-run selection, latent class filtering, traversal stepping, recorded classification counts, label budgets, code/glossary search, mobile navigation, and overflow. Screenshots were inspected during development and remain under ignored `.research/browser/`.

The scientific tests cover output-size arithmetic, kernel sliding/multiplication, zero padding, the float32 browser convolution implementation, BCE/KL, interpolation validation, and the notebook's 20% warm-up convention.

---

## Created and modified files

**Modified**

- `README.md` — full delivery documentation
- `.gitignore` — excludes research, downloads, build output, reports, datasets, checkpoints, and TypeScript build info

**Created**

- React/Vite scaffolding: `package.json`, `package-lock.json`, `index.html`, `tsconfig*.json`, `vite.config.ts`, `vitest.config.ts`, `eslint.config.js`
- Application source: `src/main.tsx`, `src/App.tsx`, `src/styles.css`, all files under `src/components/`, `src/data/`, `src/hooks/`, and `src/utils/`
- Public evidence assets and compact latent data under `public/`
- Reproducible asset scripts under `scripts/`
- Playwright configuration and browser tests under `tests/` and `playwright.config.ts`

The authoritative notebook `Copy_of_CI_Project.ipynb` was not modified.

---

## Git delivery status

- Branch: `arena/4105c8a3-ci-project`
- Base commit: `944eafc39073c350d3e9acec87e6e22c9ead5611`
- Remote: `https://github.com/Mo-Bt/Ci_Project.git`
- Delivery commit: current branch HEAD, created after the validation above
- No force-push, branch switch, or Drive write was used

After a successful delivery commit, `git status --short` should show a clean working tree; ignored research/download/build artifacts are intentionally not tracked.

---

## Redesign delivery

The senior-engineer redesign is specified in `REFACTOR_PLAN.md` and implemented as an editorial research workspace. It preserves the original 20-section order and all scientific evidence while replacing the compact demo presentation with larger type, explicit chapter narrative, a direct research answer, consistent evidence treatment, responsive technical layouts, and purposeful interaction feedback.

The dependency audit is clean after upgrading Vite, Vitest, and KaTeX. No ImageNet data, credentials, checkpoints, or private paths were added.
