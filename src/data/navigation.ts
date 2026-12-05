export type ChapterId = "frame" | "learn" | "analyze" | "classify" | "verify";

export interface Chapter {
  id: ChapterId;
  number: string;
  title: string;
  kicker: string;
  description: string;
}

export interface NavigationItem {
  id: string;
  label: string;
  shortLabel: string;
  chapter: ChapterId;
  icon:
    | "overview"
    | "pipeline"
    | "dataset"
    | "image"
    | "transform"
    | "convolution"
    | "architecture"
    | "math"
    | "training"
    | "experiments"
    | "latent"
    | "traversal"
    | "interpolation"
    | "classification"
    | "demo"
    | "labels"
    | "evaluation"
    | "requirements"
    | "code"
    | "glossary";
  description: string;
}

export const chapters: Chapter[] = [
  {
    id: "frame",
    number: "01",
    title: "Frame the problem",
    kicker: "Question · pipeline · dataset",
    description:
      "Understand what is being measured, how the experiment is organized, and what data is actually available.",
  },
  {
    id: "learn",
    number: "02",
    title: "Learn representations",
    kicker: "Pixels · model · mathematics · training",
    description:
      "Follow an image through preprocessing, convolution, the VAE objective, and six controlled training runs.",
  },
  {
    id: "analyze",
    number: "03",
    title: "Inspect the latent space",
    kicker: "Experiments · geometry · movement",
    description:
      "Compare runs, explore recorded projections, and watch the decoder respond to traversal and interpolation.",
  },
  {
    id: "classify",
    number: "04",
    title: "Test transfer",
    kicker: "Probes · fine-tuning · labels",
    description:
      "Measure whether unsupervised representations are useful for classification and how they compare with supervision.",
  },
  {
    id: "verify",
    number: "05",
    title: "Verify the evidence",
    kicker: "Evaluation · coverage · code · glossary",
    description:
      "Inspect the best classifier, audit requirement coverage, trace the implementation, and clarify terminology.",
  },
];

export const navigation: NavigationItem[] = [
  {
    id: "overview",
    label: "Overview",
    shortLabel: "Overview",
    chapter: "frame",
    icon: "overview",
    description: "Research question, short answer, and project scale.",
  },
  {
    id: "pipeline",
    label: "Project pipeline",
    shortLabel: "Pipeline",
    chapter: "frame",
    icon: "pipeline",
    description: "Nine stages from source images to evaluation.",
  },
  {
    id: "dataset",
    label: "Dataset explorer",
    shortLabel: "Dataset",
    chapter: "frame",
    icon: "dataset",
    description: "Ten classes, array shapes, and verified splits.",
  },
  {
    id: "pixel-lab",
    label: "Image & pixel lab",
    shortLabel: "Pixel lab",
    chapter: "learn",
    icon: "image",
    description: "Upload, inspect pixels, channels, and tensors.",
  },
  {
    id: "preprocessing",
    label: "Preprocessing lab",
    shortLabel: "Preprocessing",
    chapter: "learn",
    icon: "transform",
    description: "Resize, flip, normalize, and convert tensor layout.",
  },
  {
    id: "convolution",
    label: "Convolution playground",
    shortLabel: "Convolution",
    chapter: "learn",
    icon: "convolution",
    description: "Move kernels and inspect exact output arithmetic.",
  },
  {
    id: "architecture",
    label: "VAE architecture",
    shortLabel: "Architecture",
    chapter: "learn",
    icon: "architecture",
    description: "Trace the encoder, posterior heads, and decoder.",
  },
  {
    id: "math-lab",
    label: "VAE mathematics",
    shortLabel: "Mathematics",
    chapter: "learn",
    icon: "math",
    description: "Reparameterization, BCE, KL, and beta controls.",
  },
  {
    id: "training",
    label: "Training explorer",
    shortLabel: "Training",
    chapter: "learn",
    icon: "training",
    description: "Scrub six recorded 50-epoch training histories.",
  },
  {
    id: "experiments",
    label: "Six-experiment dashboard",
    shortLabel: "Experiments",
    chapter: "analyze",
    icon: "experiments",
    description: "Compare latent size, beta, and warm-up results.",
  },
  {
    id: "latent-space",
    label: "Latent-space explorer",
    shortLabel: "Latent space",
    chapter: "analyze",
    icon: "latent",
    description: "Explore 1,282 recorded t-SNE coordinates.",
  },
  {
    id: "traversal",
    label: "Latent traversal",
    shortLabel: "Traversal",
    chapter: "analyze",
    icon: "traversal",
    description: "Play recorded decoder frames along dims 36 and 67.",
  },
  {
    id: "interpolation",
    label: "Latent interpolation",
    shortLabel: "Interpolation",
    chapter: "analyze",
    icon: "interpolation",
    description: "Travel between three recorded class pairs.",
  },
  {
    id: "classification",
    label: "Encoder comparison",
    shortLabel: "Encoder comparison",
    chapter: "classify",
    icon: "classification",
    description: "Compare probes, fine-tuning, and supervised training.",
  },
  {
    id: "classification-demo",
    label: "Classification demo",
    shortLabel: "Demo",
    chapter: "classify",
    icon: "demo",
    description: "Replay recorded aggregate predictions honestly.",
  },
  {
    id: "label-efficiency",
    label: "Label-efficiency lab",
    shortLabel: "Label efficiency",
    chapter: "classify",
    icon: "labels",
    description: "Compare measured 10% and 100% label budgets.",
  },
  {
    id: "evaluation",
    label: "Evaluation & results",
    shortLabel: "Evaluation",
    chapter: "verify",
    icon: "evaluation",
    description: "Inspect the best classifier and confusion matrix.",
  },
  {
    id: "coverage",
    label: "Requirements coverage",
    shortLabel: "Requirements",
    chapter: "verify",
    icon: "requirements",
    description: "Audit implemented, partial, missing, and unverifiable items.",
  },
  {
    id: "code",
    label: "Code explorer",
    shortLabel: "Code explorer",
    chapter: "verify",
    icon: "code",
    description: "Search cell-traceable notebook implementation.",
  },
  {
    id: "glossary",
    label: "Technical glossary",
    shortLabel: "Glossary",
    chapter: "verify",
    icon: "glossary",
    description: "Plain-language and project-specific definitions.",
  },
];

export const getChapter = (id: ChapterId) =>
  chapters.find((chapter) => chapter.id === id)!;
