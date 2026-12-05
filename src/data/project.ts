export type EvidenceStatus =
  "implemented" | "partial" | "missing" | "unverifiable";

export interface ClassMeta {
  id: number;
  name: string;
  color: string;
  valCount: number;
  testCount: number;
  trainCount: number | null;
  samples: string[];
  description: string;
  overlap?: string;
}

export const project = {
  title: "Learning ImageNet Representations",
  subtitle:
    "Variational Autoencoders, Latent Space Analysis, and Supervised Classification",
  course: "Computational Intelligence — Milestone 1",
  question:
    "Can a VAE learn useful image representations without class labels, and how useful are they for classification compared with supervised learning?",
  notebook: "Copy_of_CI_Project.ipynb",
  cellConvention: "Cell references use zero-based notebook indices.",
  totals: {
    images: 13318,
    classes: 10,
    train: 11536,
    val: 1282,
    test: 500,
    width: 64,
    height: 64,
    channels: 3,
  },
  selectedVAE: "exp1_baseline",
  selectionCriterion:
    "Lowest VAL negative ELBO, computed with β = 1 (BCE surrogate).",
  hardware: "NVIDIA Tesla T4",
  sourceNotes: [
    "Actual implementation and recorded outputs come from the supplied notebook.",
    "The official PDF supplies requirements; it does not supply experimental measurements.",
    "No ImageNet images, checkpoints, or credentials are included in this website.",
  ],
};

export const classes: ClassMeta[] = [
  {
    id: 0,
    name: "partridge",
    color: "#4aa8ff",
    valCount: 130,
    testCount: 50,
    trainCount: null,
    samples: [],
    description: "A bird class with visual texture and background variation.",
    overlap:
      "Recorded k-NN overlap with cicada: 45 mutual cross-validated misclassifications.",
  },
  {
    id: 1,
    name: "cocker spaniel",
    color: "#ff9f43",
    valCount: 130,
    testCount: 50,
    trainCount: null,
    samples: Array.from(
      { length: 6 },
      (_, i) => `/assets/samples/cocker-spaniel-${i + 1}.webp`,
    ),
    description:
      "A spaniel breed used as the notebook’s baseline for latent traversal.",
    overlap:
      "Most overlapping measured pair: cocker spaniel ↔ Sussex spaniel, 57 mutual k-NN misclassifications.",
  },
  {
    id: 2,
    name: "Sussex spaniel",
    color: "#55d986",
    valCount: 130,
    testCount: 50,
    trainCount: null,
    samples: Array.from(
      { length: 6 },
      (_, i) => `/assets/samples/sussex-spaniel-${i + 1}.webp`,
    ),
    description:
      "A second spaniel breed with strong visual similarity to the cocker spaniel.",
    overlap:
      "Largest single TEST confusion: 11 Sussex spaniels predicted as cocker spaniel.",
  },
  {
    id: 3,
    name: "cicada",
    color: "#b483ff",
    valCount: 130,
    testCount: 50,
    trainCount: null,
    samples: [],
    description: "An insect class with fine structural detail.",
    overlap:
      "Recorded k-NN overlap with partridge: 45 mutual cross-validated misclassifications.",
  },
  {
    id: 4,
    name: "dragonfly",
    color: "#f472b6",
    valCount: 130,
    testCount: 50,
    trainCount: null,
    samples: [],
    description: "An insect class with elongated wings and body structure.",
    overlap: "Eight TEST cicadas were predicted as dragonfly.",
  },
  {
    id: 5,
    name: "boathouse",
    color: "#22d3ee",
    valCount: 130,
    testCount: 50,
    trainCount: null,
    samples: [],
    description:
      "A structure class representing a building associated with boats.",
  },
  {
    id: 6,
    name: "paintbrush",
    color: "#fbbf24",
    valCount: 130,
    testCount: 50,
    trainCount: null,
    samples: [],
    description: "A tool class with a handle and dense bristle region.",
  },
  {
    id: 7,
    name: "pirate",
    color: "#94a3b8",
    valCount: 112,
    testCount: 50,
    trainCount: null,
    samples: [],
    description:
      "A person/role class; the only class with fewer than 130 VAL images.",
    overlap:
      "Recorded k-NN overlap with wing: 39 mutual cross-validated misclassifications.",
  },
  {
    id: 8,
    name: "wing",
    color: "#fb7185",
    valCount: 130,
    testCount: 50,
    trainCount: null,
    samples: [],
    description:
      "An aircraft-part class; not the biological wing of an animal.",
  },
  {
    id: 9,
    name: "French loaf",
    color: "#a3e635",
    valCount: 130,
    testCount: 50,
    trainCount: null,
    samples: ["/assets/samples/french-loaf-endpoint.webp"],
    description:
      "A bread class used as the second endpoint in the notebook’s interpolation study.",
  },
];

export const CLASS_NAMES = classes.map((item) => item.name);
export const SAMPLE_IMAGES = classes.flatMap((item) =>
  item.samples.map((src, index) => ({
    src,
    name: `${item.name.replaceAll(" ", "-")}-${index + 1}.webp`,
    class: item.name,
  })),
);

export interface VAERun {
  name: string;
  short: string;
  latentDim: number;
  beta: number;
  warmup: boolean;
  epochs: number;
  valMse: number;
  valReconBce: number;
  valKl: number;
  valNegElbo: number;
  activeUnits: number;
  trainTimeS: number;
  peakGpuMemMb: number;
  params: number;
  selected?: boolean;
}

export const vaeRuns: VAERun[] = [
  {
    name: "exp1_baseline",
    short: "Baseline",
    latentDim: 128,
    beta: 1,
    warmup: false,
    epochs: 50,
    valMse: 0.010946,
    valReconBce: 6968.850418,
    valKl: 105.031268,
    valNegElbo: 7073.881686,
    activeUnits: 128,
    trainTimeS: 1057.559963,
    peakGpuMemMb: 2058.80127,
    params: 15287619,
    selected: true,
  },
  {
    name: "exp2_latent32",
    short: "Latent 32",
    latentDim: 32,
    beta: 1,
    warmup: false,
    epochs: 50,
    valMse: 0.016486,
    valReconBce: 7398.331527,
    valKl: 73.620967,
    valNegElbo: 7471.952494,
    activeUnits: 32,
    trainTimeS: 1046.9765,
    peakGpuMemMb: 2027.92627,
    params: 12928131,
  },
  {
    name: "exp3_latent256",
    short: "Latent 256",
    latentDim: 256,
    beta: 1,
    warmup: false,
    epochs: 50,
    valMse: 0.011247,
    valReconBce: 6975.191198,
    valKl: 103.359003,
    valNegElbo: 7078.550201,
    activeUnits: 256,
    trainTimeS: 1065.30629,
    peakGpuMemMb: 2093.304199,
    params: 18433603,
  },
  {
    name: "exp4_beta0.5",
    short: "β = 0.5",
    latentDim: 128,
    beta: 0.5,
    warmup: false,
    epochs: 50,
    valMse: 0.009563,
    valReconBce: 6921.704,
    valKl: 159.845367,
    valNegElbo: 7081.549367,
    activeUnits: 128,
    trainTimeS: 1056.424014,
    peakGpuMemMb: 2058.92627,
    params: 15287619,
  },
  {
    name: "exp5_beta4",
    short: "β = 4",
    latentDim: 128,
    beta: 4,
    warmup: false,
    epochs: 50,
    valMse: 0.015674,
    valReconBce: 7121.897887,
    valKl: 40.843789,
    valNegElbo: 7162.741676,
    activeUnits: 128,
    trainTimeS: 1054.51761,
    peakGpuMemMb: 2058.92627,
    params: 15287619,
  },
  {
    name: "exp6_warmup",
    short: "KL warm-up",
    latentDim: 128,
    beta: 1,
    warmup: true,
    epochs: 50,
    valMse: 0.010999,
    valReconBce: 6980.731494,
    valKl: 108.519326,
    valNegElbo: 7089.250821,
    activeUnits: 128,
    trainTimeS: 1055.300633,
    peakGpuMemMb: 2058.92627,
    params: 15287619,
  },
];

export interface ClassifierMetric {
  method: string;
  label: string;
  short: string;
  color: string;
  labels: number;
  valAcc: number | null;
  valAccStd: number | null;
  valF1: number | null;
  valF1Std: number | null;
  testAcc: number;
  testAccStd: number;
  testF1: number;
  testF1Std: number;
  trainableParams: number;
  totalParams: number;
  trainTimeS: number;
  inferMs: number;
  peakGpuMemMb: number;
}

export const classifierMetrics: ClassifierMetric[] = [
  {
    method: "linear_probe",
    label: "Frozen encoder + linear probe",
    short: "Linear probe",
    color: "#38bdf8",
    labels: 100,
    valAcc: 0.441,
    valAccStd: 0.003,
    valF1: 0.434,
    valF1Std: 0.004,
    testAcc: 0.376,
    testAccStd: 0.014,
    testF1: 0.374,
    testF1Std: 0.015,
    trainableParams: 1290,
    totalParams: 10081098,
    trainTimeS: 4.4,
    inferMs: 0.277,
    peakGpuMemMb: 367,
  },
  {
    method: "mlp_probe",
    label: "Frozen encoder + MLP probe",
    short: "MLP probe",
    color: "#a78bfa",
    labels: 100,
    valAcc: 0.51,
    valAccStd: 0.0,
    valF1: 0.51,
    valF1Std: 0.003,
    testAcc: 0.46,
    testAccStd: 0.014,
    testF1: 0.46,
    testF1Std: 0.013,
    trainableParams: 71178,
    totalParams: 10150986,
    trainTimeS: 5.4,
    inferMs: 0.286,
    peakGpuMemMb: 370,
  },
  {
    method: "finetuned_encoder",
    label: "Fine-tuned encoder",
    short: "Fine-tuned",
    color: "#34d399",
    labels: 100,
    valAcc: 0.718,
    valAccStd: 0.003,
    valF1: 0.722,
    valF1Std: 0.001,
    testAcc: 0.663,
    testAccStd: 0.025,
    testF1: 0.666,
    testF1Std: 0.024,
    trainableParams: 10081098,
    totalParams: 10081098,
    trainTimeS: 372.4,
    inferMs: 0.339,
    peakGpuMemMb: 1551,
  },
  {
    method: "supervised_baseline",
    label: "Supervised baseline",
    short: "Supervised",
    color: "#fb923c",
    labels: 100,
    valAcc: 0.744,
    valAccStd: 0.005,
    valF1: 0.747,
    valF1Std: 0.005,
    testAcc: 0.72,
    testAccStd: 0.016,
    testF1: 0.721,
    testF1Std: 0.016,
    trainableParams: 10081098,
    totalParams: 10081098,
    trainTimeS: 371.7,
    inferMs: 0.341,
    peakGpuMemMb: 1550,
  },
  {
    method: "pretrained_reference",
    label: "ImageNet-pretrained ResNet-18 reference",
    short: "Pretrained ref.",
    color: "#f472b6",
    labels: 100,
    valAcc: null,
    valAccStd: null,
    valF1: null,
    valF1Std: null,
    testAcc: 0.924,
    testAccStd: 0,
    testF1: 0.924,
    testF1Std: 0,
    trainableParams: 11181642,
    totalParams: 11181642,
    trainTimeS: 483.1,
    inferMs: 1.22,
    peakGpuMemMb: 4584,
  },
  {
    method: "linear_probe",
    label: "Frozen encoder + linear probe",
    short: "Linear probe",
    color: "#38bdf8",
    labels: 10,
    valAcc: 0.376,
    valAccStd: 0.015,
    valF1: 0.372,
    valF1Std: 0.013,
    testAcc: 0.328,
    testAccStd: 0.01,
    testF1: 0.326,
    testF1Std: 0.009,
    trainableParams: 1290,
    totalParams: 10081098,
    trainTimeS: 4.5,
    inferMs: 0.278,
    peakGpuMemMb: 367,
  },
  {
    method: "mlp_probe",
    label: "Frozen encoder + MLP probe",
    short: "MLP probe",
    color: "#a78bfa",
    labels: 10,
    valAcc: 0.389,
    valAccStd: 0.012,
    valF1: 0.388,
    valF1Std: 0.011,
    testAcc: 0.353,
    testAccStd: 0.021,
    testF1: 0.35,
    testF1Std: 0.018,
    trainableParams: 71178,
    totalParams: 10150986,
    trainTimeS: 5.4,
    inferMs: 0.287,
    peakGpuMemMb: 370,
  },
  {
    method: "finetuned_encoder",
    label: "Fine-tuned encoder",
    short: "Fine-tuned",
    color: "#34d399",
    labels: 10,
    valAcc: 0.478,
    valAccStd: 0.013,
    valF1: 0.475,
    valF1Std: 0.013,
    testAcc: 0.428,
    testAccStd: 0.025,
    testF1: 0.425,
    testF1Std: 0.023,
    trainableParams: 10081098,
    totalParams: 10081098,
    trainTimeS: 372.0,
    inferMs: 0.338,
    peakGpuMemMb: 1550,
  },
  {
    method: "supervised_baseline",
    label: "Supervised baseline",
    short: "Supervised",
    color: "#fb923c",
    labels: 10,
    valAcc: 0.469,
    valAccStd: 0.014,
    valF1: 0.466,
    valF1Std: 0.017,
    testAcc: 0.442,
    testAccStd: 0.032,
    testF1: 0.439,
    testF1Std: 0.034,
    trainableParams: 10081098,
    totalParams: 10081098,
    trainTimeS: 372.1,
    inferMs: 0.336,
    peakGpuMemMb: 1550,
  },
];

export const classifierMethods = [
  {
    method: "linear_probe",
    title: "Frozen encoder + linear probe",
    tag: "Linear features",
    color: "#38bdf8",
    trainable: "1,290 head parameters",
    init: "Selected VAE encoder + new linear head",
    representation: "Standardized posterior mean μ (128-D)",
    loss: "Cross-entropy",
    note: "The encoder is frozen. A deterministic affine readout tests whether class information is linearly accessible.",
  },
  {
    method: "mlp_probe",
    title: "Frozen encoder + MLP probe",
    short: "MLP probe",
    color: "#a78bfa",
    trainable: "71,178 head parameters",
    init: "Selected VAE encoder + 128→512→10 MLP",
    representation: "Standardized posterior mean μ (128-D)",
    loss: "Cross-entropy",
    note: "One hidden layer with ReLU adds nonlinear capacity without changing the encoder.",
  },
  {
    method: "finetuned_encoder",
    title: "Fine-tuned encoder",
    color: "#34d399",
    trainable: "10,081,098 parameters",
    init: "Selected VAE encoder + new linear head",
    representation: "Posterior mean μ after end-to-end adaptation",
    loss: "Cross-entropy",
    note: "Labels adjust the encoder and the head together; the decoder and VAE loss are not used in this phase.",
  },
  {
    method: "supervised_baseline",
    title: "Supervised baseline",
    color: "#fb923c",
    trainable: "10,081,098 parameters",
    init: "Same encoder architecture, random weights",
    representation: "Posterior mean μ learned only from labels",
    loss: "Cross-entropy",
    note: "This isolates the value of unsupervised VAE pretraining under the same architecture and step budget.",
  },
  {
    method: "pretrained_reference",
    title: "Pretrained reference",
    color: "#f472b6",
    trainable: "11,181,642 parameters",
    init: "ResNet-18 IMAGENET1K_V1 + new 10-class head",
    representation: "512-D ResNet feature vector",
    loss: "Cross-entropy",
    note: "64×64 inputs are bilinearly upsampled to 224×224 and ImageNet-normalized. VAL is contaminated by pretraining, so only TEST is reported.",
  },
];

export const trainingConfig = {
  seed: 42,
  epochs: 50,
  batchSize: 128,
  learningRate: 5e-4,
  optimizer: "Adam",
  scheduler: "CosineAnnealingLR(T_max=50, eta_min=1e-5)",
  gradientClip: 1.0,
  stepsPerEpoch: 90,
  totalSteps: 4500,
  warmupSteps: 900,
  warmupEpochs: 10,
  augmentation: "Independent horizontal flip with probability 0.5 per image",
  checkpoint:
    "Weights, optimizer, scheduler, epoch, step, history, timing, peak memory and RNG state",
  validation:
    "Every epoch; fixed evaluation noise seed 0; β = 1 for negative ELBO",
};

export const classifierConfig = {
  seeds: [0, 1, 2],
  steps: 3000,
  batch: 128,
  evalEvery: 150,
  optimizer: "AdamW",
  weightDecay: 1e-4,
  probeLr: 3e-3,
  mlp: { lr: 1e-3, hidden: 512 },
  finetune: { encoderLr: 3e-4, headLr: 1e-3 },
  baseline: { encoderLr: 3e-4, headLr: 3e-4 },
  labelled10Percent: 1154,
  subsetRule:
    "Class-stratified, fixed seed 1000 + seed, same positions for every method",
};

export const confusionMatrix = [
  [42, 1, 0, 2, 0, 0, 4, 0, 1, 0],
  [1, 29, 10, 1, 0, 0, 4, 0, 0, 5],
  [1, 11, 34, 0, 0, 1, 1, 0, 1, 1],
  [3, 2, 0, 35, 8, 0, 1, 1, 0, 0],
  [3, 0, 0, 3, 38, 1, 3, 0, 2, 0],
  [3, 0, 0, 2, 0, 36, 2, 5, 1, 1],
  [3, 4, 0, 2, 6, 0, 28, 0, 3, 4],
  [1, 2, 0, 0, 1, 2, 2, 40, 2, 0],
  [0, 0, 0, 0, 1, 1, 3, 1, 44, 0],
  [1, 2, 1, 1, 1, 4, 0, 0, 0, 40],
];

export const confusionMeta = {
  method: "supervised_baseline",
  labels: 100,
  seed: 1,
  testAcc: 0.732,
  testF1: 0.732,
  reason:
    "Highest mean VAL macro-F1 among project-trained models; pretrained reference excluded.",
};

export interface Requirement {
  id: string;
  requirement: string;
  deliverable: string;
  implementation: string;
  evidence: string;
  result: string;
  status: EvidenceStatus;
}

export const requirements: Requirement[] = [
  {
    id: "R1",
    requirement: "Ten assigned ImageNet classes",
    deliverable: "Table 1.1: classes and splits",
    implementation: "CLASS_NAMES and verified label IDs 0–9",
    evidence: "Notebook cells 4, 6, 7, 28; PDF p.2, p.4",
    result: "10 classes; 13,318 images",
    status: "implemented",
  },
  {
    id: "R2",
    requirement: "Reproducible subset builder and conversion log",
    deliverable: "Raw-image extraction script; converted/rejected counts",
    implementation: "Notebook starts from images.npy; builder is not present",
    evidence: "Notebook cells 3, 6; PDF p.2, p.4",
    result: "Resizing/cropping and rejection counts unavailable",
    status: "missing",
  },
  {
    id: "R3",
    requirement: "Stratified 64×64 RGB dataset and index splits",
    deliverable: "TRAIN/VAL/TEST index files",
    implementation: "Shape, dtype, label and disjointness assertions",
    evidence: "Notebook cells 6, 7, 54; PDF p.2",
    result: "TRAIN 11,536 · VAL 1,282 · TEST 500",
    status: "implemented",
  },
  {
    id: "R4",
    requirement: "Convolutional VAE from scratch",
    deliverable: "μ, log-variance, reparameterization, decoder",
    implementation:
      "Residual Conv VAE with nearest-neighbor decoder upsampling",
    evidence: "Notebook cell 4; PDF p.3",
    result: "128-D selected model; 15,287,619 parameters",
    status: "implemented",
  },
  {
    id: "R5",
    requirement: "Six controlled VAE runs",
    deliverable: "Table 1.2",
    implementation: "Latent 32/128/256, β 0.5/1/4, warm-up on/off",
    evidence: "Notebook cells 5, 13, 30; PDF p.3–4",
    result: "Six 50-epoch runs with final VAL metrics",
    status: "implemented",
  },
  {
    id: "R6",
    requirement: "Training curves for reconstruction and KL",
    deliverable: "Required figure",
    implementation: "Per-epoch train BCE/KL and VAL −ELBO/MSE logged",
    evidence: "Notebook cells 5, 13; PDF p.4",
    result: "300 recorded epoch points; per-epoch VAL BCE/KL not exported",
    status: "partial",
  },
  {
    id: "R7",
    requirement: "VAL reconstructions for every class",
    deliverable: "Required figure",
    implementation: "save_reconstructions writes reconstructions_val.png",
    evidence: "Notebook cell 5; PDF p.4",
    result: "Output not embedded or available in supplied files",
    status: "unverifiable",
  },
  {
    id: "R8",
    requirement: "Latent projection colored by class",
    deliverable: "t-SNE or UMAP figure",
    implementation: "Direct t-SNE plus PCA→cosine t-SNE/UMAP",
    evidence: "Notebook cells 25, 35, 36, 38, 65; PDF p.3",
    result: "Recorded figures and 1,282 t-SNE coordinates available",
    status: "implemented",
  },
  {
    id: "R9",
    requirement: "Traverse active latent dimensions",
    deliverable: "Traversal figure",
    implementation: "Dims 36 and 67; ±3 SD; seven positions",
    evidence: "Notebook cells 41–43; PDF p.3",
    result: "14 recorded decoder frames available",
    status: "implemented",
  },
  {
    id: "R10",
    requirement: "Interpolate between different classes",
    deliverable: "Interpolation figure",
    implementation: "Latent-mean interpolation with recorded decoding",
    evidence: "Notebook cells 27, 45–48; PDF p.3",
    result: "Three recorded endpoint pairs; 11-frame primary sequence",
    status: "implemented",
  },
  {
    id: "R11",
    requirement: "Identify and explain class overlap",
    deliverable: "Examples and discussion",
    implementation: "5-fold cosine k-NN and symmetric confusion counts",
    evidence: "Notebook cell 25; PDF p.3",
    result: "k-NN 0.3393 ± 0.0091; silhouette −0.0093",
    status: "implemented",
  },
  {
    id: "R12",
    requirement: "Frozen linear and MLP probes",
    deliverable: "Table 1.3",
    implementation:
      "Posterior means, TRAIN-fitted standardization, one hidden layer",
    evidence: "Notebook cells 57–59, 62; PDF p.3–4",
    result: "TEST macro-F1 0.374 and 0.460 at 100% labels",
    status: "implemented",
  },
  {
    id: "R13",
    requirement: "Fine-tuned encoder and supervised baseline",
    deliverable: "Table 1.3",
    implementation:
      "Same encoder; VAE initialization versus random initialization",
    evidence: "Notebook cells 57, 60, 62; PDF p.3–4",
    result: "TEST macro-F1 0.666 versus 0.721 at 100% labels",
    status: "implemented",
  },
  {
    id: "R14",
    requirement: "Pretrained reference",
    deliverable: "Table 1.3, TEST only",
    implementation: "ResNet-18, 64→224 bilinear, ImageNet normalization, fp16",
    evidence: "Notebook cells 61, 62; PDF p.3–4",
    result: "TEST accuracy / macro-F1 0.924; VAL withheld",
    status: "implemented",
  },
  {
    id: "R15",
    requirement: "10% label efficiency study",
    deliverable: "Table 1.4",
    implementation:
      "1,154 fixed stratified TRAIN labels; three seeds; unchanged settings",
    evidence: "Notebook cells 57, 59, 60, 62; PDF p.3–4",
    result: "Means and standard deviations recorded for required methods",
    status: "implemented",
  },
  {
    id: "R16",
    requirement: "Best-classifier TEST confusion matrix",
    deliverable: "Required figure and discussion",
    implementation: "Highest mean VAL macro-F1 excluding pretrained reference",
    evidence: "Notebook cell 64; PDF p.4",
    result: "Supervised baseline, 100% labels, seed 1; acc/F1 0.732",
    status: "implemented",
  },
  {
    id: "R17",
    requirement: "Run records, checkpoint hashes and evaluation script",
    deliverable: "Auditable results and checkpoints.csv",
    implementation:
      "Notebook writes run records and hash CSV; artifacts not in repo",
    evidence: "Notebook cells 5, 10; PDF p.7",
    result: "Implementation present; checkpoint hashes not verifiable here",
    status: "partial",
  },
  {
    id: "R18",
    requirement: "Predictions, contribution report and milestone report",
    deliverable: "Repository/report submission",
    implementation:
      "Notebook contains a predictions guard; report files absent",
    evidence: "Notebook cells 10, 13; PDF p.7–8",
    result: "Not verifiable from the supplied repository",
    status: "unverifiable",
  },
];

export interface GlossaryTerm {
  term: string;
  simple: string;
  technical: string;
  project: string;
  formula?: string;
  section: string;
}

export const glossary: GlossaryTerm[] = [
  {
    term: "Dataset",
    simple: "The collection of examples used for an experiment.",
    technical:
      "A structured set of samples, labels and split indices with a documented provenance.",
    project: "13,318 RGB images across ten assigned ImageNet classes.",
    section: "dataset",
  },
  {
    term: "Sample",
    simple: "One example, here one image.",
    technical: "An indexed observation drawn from the dataset.",
    project: "One 64×64×3 uint8 array.",
    section: "dataset",
  },
  {
    term: "Class",
    simple: "A category an image can belong to.",
    technical: "A target label represented by an integer ID.",
    project: "Label 1 is cocker spaniel; label 9 is French loaf.",
    section: "dataset",
  },
  {
    term: "Label",
    simple: "The answer attached to a sample.",
    technical:
      "Supervisory target used by cross-entropy or subset stratification.",
    project: "The VAE does not use labels; probes and baselines do.",
    section: "dataset",
  },
  {
    term: "RGB",
    simple: "Three color channels: red, green and blue.",
    technical:
      "Additive color representation with channel values in [0, 255] for uint8 images.",
    project: "images.npy has shape (13318, 64, 64, 3).",
    section: "pixel-lab",
  },
  {
    term: "Pixel",
    simple: "One tiny picture element.",
    technical: "A scalar intensity at a spatial coordinate in one channel.",
    project: "Each image has 64×64×3 = 12,288 scalar values.",
    section: "pixel-lab",
  },
  {
    term: "Array",
    simple: "A grid of numbers.",
    technical: "An n-dimensional container with a shape and dtype.",
    project: "The source images are a NumPy uint8 array.",
    section: "pixel-lab",
  },
  {
    term: "Tensor",
    simple: "An array a neural network can operate on.",
    technical:
      "A multidimensional object supporting differentiable computation.",
    project: "to_tensor returns float32 NCHW tensors in [0, 1].",
    section: "pixel-lab",
  },
  {
    term: "Shape",
    simple: "The size of each dimension.",
    technical: "An ordered tuple describing tensor dimensionality.",
    project: "(1, 64, 64, 3) becomes (1, 3, 64, 64).",
    section: "pixel-lab",
  },
  {
    term: "Data Type",
    simple: "The kind of number being stored.",
    technical: "The numeric representation controlling precision and range.",
    project: "uint8 pixels become float32 values.",
    section: "pixel-lab",
  },
  {
    term: "Normalization",
    simple: "Rescaling values to a useful range.",
    technical:
      "A deterministic transformation; the VAE divides by 255, while probes standardize μ using TRAIN statistics.",
    project: "The pretrained ResNet uses ImageNet channel mean/std instead.",
    section: "preprocessing",
  },
  {
    term: "Augmentation",
    simple: "A label-preserving variation of training data.",
    technical:
      "A stochastic transformation applied during training to reduce overfitting.",
    project:
      "Each VAE training image is horizontally flipped with probability 0.5.",
    section: "preprocessing",
  },
  {
    term: "CNN",
    simple: "A network built from small sliding filters.",
    technical:
      "A convolutional neural network exploiting local spatial structure and weight sharing.",
    project: "The VAE encoder has four strided convolutional stages.",
    section: "convolution",
  },
  {
    term: "Convolution",
    simple: "Sliding a small pattern detector across an image.",
    technical:
      "A local weighted sum between an input patch and a kernel, producing a feature map.",
    project: "The first encoder kernel is 4×4 with stride 2 and padding 1.",
    section: "convolution",
  },
  {
    term: "Kernel",
    simple: "The small grid of weights used in convolution.",
    technical: "A learnable filter applied at every valid spatial location.",
    project: "Residual blocks use 3×3 kernels with padding 1.",
    section: "convolution",
  },
  {
    term: "Feature Map",
    simple: "The pattern responses after a filter.",
    technical: "The output activation tensor of a convolutional layer.",
    project: "The first encoder feature map has shape (N, 64, 32, 32).",
    section: "convolution",
  },
  {
    term: "Encoder",
    simple: "The compressor.",
    technical:
      "A network qφ(z|x) parameterizing a diagonal Gaussian posterior in latent space.",
    project:
      "Four residual convolutional stages produce 8,192 features before μ and log-variance heads.",
    section: "architecture",
  },
  {
    term: "Decoder",
    simple: "The reconstructor.",
    technical: "A network pθ(x|z) mapping latent samples back to image space.",
    project:
      "Nearest-neighbor upsampling and residual blocks reconstruct 64×64 RGB images.",
    section: "architecture",
  },
  {
    term: "Latent Space",
    simple: "The compact coordinate system learned by the model.",
    technical:
      "The probabilistic space of z governed by the VAE prior and posterior.",
    project: "The selected VAE uses a 128-dimensional latent vector.",
    section: "latent-space",
  },
  {
    term: "Mean",
    simple: "The center of a distribution.",
    technical: "μ, the posterior mean for each latent dimension.",
    project: "Frozen classifiers use μ rather than a random z.",
    section: "math-lab",
  },
  {
    term: "Variance",
    simple: "How spread out a distribution is.",
    technical:
      "σ², the posterior variance; active-unit analysis uses variance of μ across VAL images.",
    project: "A latent unit is active when VarVAL(μ) > 0.01.",
    section: "math-lab",
  },
  {
    term: "Log-Variance",
    simple: "Variance expressed on a log scale.",
    technical:
      "ℓ = log σ², predicted directly to keep σ² positive during exponentiation.",
    project: "The notebook clamps log-variance to [−10, 10].",
    section: "math-lab",
  },
  {
    term: "Sampling",
    simple: "Drawing a value from a probability distribution.",
    technical: "Selecting z from the diagonal Gaussian posterior.",
    project:
      "Training uses sampled z; evaluation also samples with a fixed RNG seed.",
    section: "architecture",
  },
  {
    term: "Reparameterization",
    simple: "Moving randomness outside the differentiable path.",
    technical:
      "z = μ + σ⊙ε with ε ~ N(0,I), enabling gradients through μ and σ.",
    project: "Implemented exactly in VAE.reparameterize.",
    section: "architecture",
    formula: "z = \\mu + \\sigma \\odot \\epsilon",
  },
  {
    term: "KL Divergence",
    simple: "A penalty for moving the posterior away from the prior.",
    technical:
      "Kullback–Leibler divergence between the diagonal Gaussian posterior and standard normal prior.",
    project: "Summed over latent dimensions and averaged over the batch.",
    section: "math-lab",
    formula: "D_{KL}=-\\tfrac12\\sum(1+\\ell-\\mu^2-e^\\ell)",
  },
  {
    term: "Reconstruction Loss",
    simple: "How far the rebuilt image is from the input.",
    technical:
      "The notebook uses summed binary cross-entropy divided by batch size.",
    project: "For one image the BCE sums all 12,288 channel-pixels.",
    section: "math-lab",
    formula: "L_{rec}=-\\sum[x\\log p+(1-x)\\log(1-p)]",
  },
  {
    term: "ELBO",
    simple: "The objective that balances reconstruction and regularity.",
    technical:
      "Evidence lower bound; its negative is reconstruction loss plus KL at β=1.",
    project:
      "The BCE likelihood is a surrogate, so values are only compared within these runs.",
    section: "math-lab",
    formula: "\\mathcal{L}=L_{rec}+\\beta D_{KL}",
  },
  {
    term: "Beta",
    simple: "The knob controlling latent regularization.",
    technical: "β weights the KL term relative to reconstruction.",
    project: "The six runs compare β = 0.5, 1 and 4.",
    section: "math-lab",
  },
  {
    term: "Backpropagation",
    simple: "Working backward to assign blame for the loss.",
    technical: "Automatic differentiation through the computational graph.",
    project: "loss.backward() computes VAE and classifier gradients.",
    section: "training",
  },
  {
    term: "Optimizer",
    simple: "The rule that updates weights.",
    technical: "An iterative parameter-update algorithm using gradients.",
    project: "Adam for VAE training; AdamW for classifiers.",
    section: "training",
  },
  {
    term: "Gradient",
    simple: "The direction in which a parameter affects the loss.",
    technical:
      "The vector of partial derivatives of the objective with respect to parameters.",
    project: "VAE gradients are clipped to global norm 1.0.",
    section: "training",
  },
  {
    term: "Epoch",
    simple: "One pass through the training data.",
    technical: "A full traversal of the training index set.",
    project:
      "The implementation drops the final incomplete batch: 90 steps per epoch.",
    section: "training",
  },
  {
    term: "Batch",
    simple: "A small group processed together.",
    technical: "The subset of samples used for one gradient update.",
    project: "VAE and classifier batch size is 128.",
    section: "training",
  },
  {
    term: "Validation",
    simple: "The data used to make choices.",
    technical:
      "A held-out split for model selection, distinct from final TEST evaluation.",
    project: "Best classifier weights are selected by VAL macro-F1.",
    section: "dataset",
  },
  {
    term: "Linear Probe",
    simple: "A simple linear classifier on frozen features.",
    technical: "An affine map trained on fixed encoder outputs.",
    project: "μ is standardized, then mapped 128→10.",
    section: "classification",
  },
  {
    term: "MLP",
    simple: "A small nonlinear classifier.",
    technical: "A multilayer perceptron with nonlinear activations.",
    project: "The chosen probe is 128→512→10 with ReLU.",
    section: "classification",
  },
  {
    term: "Fine-tuning",
    simple: "Adjusting a pretrained representation for a new task.",
    technical:
      "End-to-end optimization of encoder and task head from pretrained weights.",
    project: "The VAE encoder starts fine-tuning with a 10-class head.",
    section: "classification",
  },
  {
    term: "Accuracy",
    simple: "The fraction of correct predictions.",
    technical: "Top-1 classification accuracy: correct / total.",
    project: "Best project classifier TEST accuracy is 0.732.",
    section: "evaluation",
  },
  {
    term: "Macro-F1",
    simple: "Average class balance in a single score.",
    technical:
      "Unweighted mean of per-class F1 scores, giving every class equal weight.",
    project: "Used for VAL checkpoint selection and classifier comparison.",
    section: "evaluation",
    formula: "F1_c=\\frac{2TP_c}{2TP_c+FP_c+FN_c}",
  },
  {
    term: "Confusion Matrix",
    simple: "A table of true versus predicted classes.",
    technical: "Counts C[i,j] of true class i predicted as class j.",
    project: "11 Sussex spaniels were predicted as cocker spaniel.",
    section: "evaluation",
  },
  {
    term: "UMAP",
    simple: "A way to draw a high-dimensional map in 2D.",
    technical:
      "A nonlinear manifold approximation preserving local neighborhood structure.",
    project:
      "The comparison uses PCA(20) then cosine UMAP, separately for each representation.",
    section: "latent-space",
  },
  {
    term: "t-SNE",
    simple: "Another 2D map that keeps nearby points nearby.",
    technical:
      "A probabilistic embedding minimizing Kullback–Leibler divergence between pairwise similarities.",
    project: "1,282 recorded VAL coordinates are interactive in this website.",
    section: "latent-space",
  },
  {
    term: "Latent Traversal",
    simple: "Moving along one latent coordinate.",
    technical:
      "Changing zᵢ while holding all other coordinates fixed, then decoding.",
    project: "The notebook traverses dims 36 and 67 from −3 to +3 SD.",
    section: "traversal",
  },
  {
    term: "Latent Interpolation",
    simple: "Taking a path between two latent vectors.",
    technical: "z(t) = (1−t)zA + t zB, followed by decoding.",
    project: "The recorded primary pair is cocker spaniel → French loaf.",
    section: "interpolation",
    formula: "z(t)=(1-t)z_A+t z_B",
  },
  {
    term: "Data Leakage",
    simple: "Letting evaluation information influence training decisions.",
    technical:
      "Any dependence of fitting or model selection on held-out data or statistics.",
    project:
      "TEST must not select epochs, hyperparameters or the best classifier.",
    section: "dataset",
  },
];
