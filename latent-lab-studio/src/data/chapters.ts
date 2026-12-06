export type ChapterId =
  | 'overview'
  | 'labs'
  | 'model'
  | 'latent'
  | 'classification'
  | 'review'
  | 'notebook';

export interface ChapterSectionMeta {
  id: string;
  number: string;
  label: string;
  description: string;
  keywords: string[];
}

export interface ChapterMeta {
  id: ChapterId;
  index: string;
  title: string;
  shortTitle: string;
  description: string;
  sections: ChapterSectionMeta[];
}

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'overview',
    index: '01',
    title: 'Overview & Data',
    shortTitle: 'Overview',
    description: 'Research thesis, executive verdict, nine-stage pipeline, and the 10-class ImageNet subset.',
    sections: [
      { id: 'overview', number: '01', label: 'Thesis & Verdict', description: 'Core research question, VAE architecture flow, and 30-second empirical verdict.', keywords: ['hero', 'summary', 'f1', '0.374', '0.732', 'checkpoint'] },
      { id: 'pipeline', number: '02', label: 'Research Pipeline', description: 'Nine connected stages from raw ImageNet classes to held-out TEST evaluation.', keywords: ['stages', 'workflow', 'prepare', 'split'] },
      { id: 'dataset', number: '03', label: 'Dataset & Classes', description: '13,318 samples (64×64 RGB), 10 classes, splits, and visual overlap pairs.', keywords: ['imagenet', 'cocker spaniel', 'sussex spaniel', 'partridge', 'cicada', 'splits'] },
    ],
  },
  {
    id: 'labs',
    index: '02',
    title: 'Vision Labs',
    shortTitle: 'Labs',
    description: 'Hands-on browser workbench for pixel inspection, tensor layouts, and 2D convolution.',
    sections: [
      { id: 'pixel-lab', number: '04', label: 'Pixel & Channel Loupe', description: 'Inspect local or sample images at 64×64 resolution across R, G, B, and Grayscale.', keywords: ['rgb', 'pixel', 'upload', 'channel', 'neighborhood'] },
      { id: 'preprocessing', number: '05', label: 'Tensor Preprocessing', description: 'Trace uint8 → float32 [0,1] normalization, horizontal flip, and NCHW vs NHWC memory.', keywords: ['nchw', 'nhwc', 'batch', 'memory', 'flip', 'totensor'] },
      { id: 'convolution', number: '06', label: '2D Convolution Playground', description: 'Interactive kernel weights, stride, zero padding, animated window & dot-product arithmetic.', keywords: ['kernel', 'stride', 'padding', 'sobel', 'edge', 'cross-correlation'] },
    ],
  },
  {
    id: 'model',
    index: '03',
    title: 'VAE Model',
    shortTitle: 'Model',
    description: 'Residual encoder/decoder blueprint, interactive ELBO mathematics, and 50-epoch training dynamics.',
    sections: [
      { id: 'architecture', number: '07', label: 'VAE Architecture', description: 'Interactive 4-stage residual encoder, Gaussian bottleneck, and NN-upsampling decoder.', keywords: ['encoder', 'decoder', 'resblock', '15287619', 'parameters'] },
      { id: 'math-lab', number: '08', label: 'ELBO & β-VAE Math', description: 'Live Gaussian reparameterization z = μ + σε and per-image BCE + β·KL loss calculator.', keywords: ['elbo', 'kl', 'bce', 'reparameterization', 'gaussian', 'beta'] },
      { id: 'training', number: '09', label: 'Training Dynamics', description: 'Recorded 50-epoch training curves across all six controlled runs and KL warm-up schedule.', keywords: ['epoch', 'adam', 'cosine', 'warmup', 'tesla t4', 'curves'] },
    ],
  },
  {
    id: 'latent',
    index: '04',
    title: 'Latent Space',
    shortTitle: 'Latent',
    description: 'Six controlled runs, 1,282-point manifold explorer, latent traversals, and interpolations.',
    sections: [
      { id: 'experiments', number: '10', label: 'Six Controlled Runs', description: 'Side-by-side comparison of latent dimensions (32/128/256), β (0.5/1/4), and warm-up.', keywords: ['exp1_baseline', 'nelbo', 'mse', 'active units'] },
      { id: 'latent-space', number: '11', label: 'Manifold Explorer', description: 'Interactive 1,282-point VAL t-SNE scatter plot with live 128-D posterior-mean inspection.', keywords: ['tsne', 'umap', 'knn', 'silhouette', 'discrepancy', 'val_mu'] },
      { id: 'traversal', number: '12', label: 'Latent Traversal', description: 'Scrub and play notebook-decoded frames across dimensions 36 and 67 (−3 to +3 SD).', keywords: ['dim 36', 'dim 67', 'sd', 'playback'] },
      { id: 'interpolation', number: '13', label: 'Latent Interpolation', description: 'Linear paths between classes decoded into image sequences.', keywords: ['cocker loaf', 'partridge dragonfly', 'boathouse pirate'] },
    ],
  },
  {
    id: 'classification',
    index: '05',
    title: 'Classification',
    shortTitle: 'Classify',
    description: 'Downstream transfer benchmarks, 10×10 confusion matrix, label efficiency, and evaluation.',
    sections: [
      { id: 'classification', number: '14', label: 'Encoder Comparison', description: 'Frozen linear/MLP probes vs fine-tuned VAE encoder vs supervised & ResNet-18 baselines.', keywords: ['linear probe', 'mlp probe', 'fine-tuned', 'supervised', 'resnet-18'] },
      { id: 'classification-demo', number: '15', label: 'Decision Explorer', description: 'Replay official TEST confusion counts and inspect why live checkpoint inference is disabled.', keywords: ['precision', 'recall', 'f1', 'limits', 'privacy'] },
      { id: 'label-efficiency', number: '16', label: 'Label Efficiency', description: 'Compare 10% (1,154 labels) vs 100% (11,536 labels) across 3 random seeds.', keywords: ['10%', '100%', 'budget', 'seeds'] },
      { id: 'hyperparameter-trials', number: '17', label: 'Hyperparameter Trials', description: 'All 15 recorded VAL tuning trials across probes, fine-tuning, and supervised baseline.', keywords: ['trials', 'hyperparameter', 'lr', 'tuning', '8 trials'] },
      { id: 'evaluation', number: '18', label: 'Confusion Matrix & Table 1.3', description: 'Interactive 10×10 TEST heatmap, top directional confusions, and complete Table 1.3.', keywords: ['confusion matrix', 'macro-f1', 'sussex', 'cocker', '0.732', 'gpu', 'latency'] },
    ],
  },
  {
    id: 'review',
    index: '06',
    title: 'Review & Code',
    shortTitle: 'Review',
    description: 'Official Tables 1.1–1.4, Oral Defense Q&A, 18-item audit, code explorer, and glossary.',
    sections: [
      { id: 'milestone-tables', number: '19', label: 'Official Tables (1.1–1.4)', description: 'Interactive Milestone 1 tables with one-click LaTeX copy and CSV export.', keywords: ['table 1.1', 'table 1.2', 'table 1.3', 'table 1.4', 'latex', 'csv', 'export'] },
      { id: 'defense-brief', number: '20', label: 'Oral Defense & Submission', description: 'Rubric Q&A briefs, repository readiness checklist, and AI-tool disclosure.', keywords: ['oral', 'defense', 'submission', 'ai disclosure', 'm1-final', 'checkpoints'] },
      { id: 'coverage', number: '21', label: 'Requirements Audit', description: 'Honest mapping of all 18 Milestone 1 requirements to implemented evidence and gaps.', keywords: ['r1', 'r18', 'implemented', 'missing', 'partial', 'unverifiable'] },
      { id: 'code', number: '22', label: 'Notebook Code Explorer', description: 'Searchable Python code snippets traced to zero-based cells of Copy_of_CI_Project.ipynb.', keywords: ['python', 'pytorch', 'cell', 'snippet', 'code'] },
      { id: 'glossary', number: '23', label: 'Scientific Glossary', description: 'Plain-language, technical, mathematical, and project-specific definitions.', keywords: ['terms', 'definitions', 'formulas'] },
    ],
  },
  {
    id: 'notebook',
    index: '07',
    title: 'Full Notebook',
    shortTitle: 'Notebook',
    description: 'Complete 53-cell executed Colab notebook (CI_Project_Final12_(1).ipynb) with code, logs, and all 18 figures.',
    sections: [
      { id: 'notebook-viewer', number: '24', label: 'Notebook Cell Explorer', description: 'Browse, search, and inspect every code cell, output log, and embedded figure from Team T09’s executed notebook.', keywords: ['ipynb', 'colab', 'cells', 'outputs', 'logs', 'notebook', 'all code'] },
    ],
  },
];

export const SECTION_TO_CHAPTER: Record<string, ChapterId> = Object.fromEntries(
  CHAPTERS.flatMap((chapter) => chapter.sections.map((section) => [section.id, chapter.id])),
) as Record<string, ChapterId>;
