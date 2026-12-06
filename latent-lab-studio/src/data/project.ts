export type EvidenceStatus = 'implemented' | 'partial' | 'missing' | 'unverifiable';

export interface ClassMeta {
  id: number;
  wordnetId: string;
  name: string;
  color: string;
  valCount: number;
  testCount: number;
  trainCount: number;
  samples: string[];
  description: string;
  overlap?: string;
}

export const project = {
  title: 'Learning ImageNet Representations',
  subtitle: 'Variational Autoencoders, Latent Space Analysis, and Supervised Classification',
  course: 'CSE473: Computational Intelligence — Milestone 1 (Team T09)',
  question: 'Can a VAE learn useful image representations without class labels, and how useful are they for classification compared with supervised learning?',
  notebook: 'CI_Project_Final12_(1).ipynb',
  cellConvention: 'Cell references follow zero-based indices of CI_Project_Final12_(1).ipynb.',
  totals: { images: 13318, classes: 10, train: 11536, val: 1282, test: 500, width: 64, height: 64, channels: 3 },
  selectedVAE: 'exp1_baseline',
  selectionCriterion: 'Lowest VAL negative ELBO, computed with β = 1 (BCE surrogate).',
  hardware: 'NVIDIA Tesla T4',
  datasetIntegrity: {
    fingerprint: '5798dbf1104037f4',
    subset10PctSha256: '77cb489b1adf262c',
    sourceModes: { L: 157, RGB: 13161 },
    rejectedFiles: 0,
    builderPath: 'src/build_subset.py',
  },
  sourceNotes: [
    'All metrics, tables, and all 18 illustrations come directly from Team T09’s executed CI_Project_Final12_(1).ipynb.',
    'Selection strictly uses VAL (locked before single-pass deferred TEST evaluation); ResNet-18 VAL is withheld due to ILSVRC-2012 overlap.',
    'Browser pixel/tensor/convolution/ELBO labs execute live locally; live model inference requires checkpoints hosted externally.',
  ],
};

export const classes: ClassMeta[] = [
  { id: 0, wordnetId: 'n01807496', name: 'partridge', color: '#4aa8ff', valCount: 130, testCount: 50, trainCount: 1170, samples: [], description: 'A ground-dwelling bird class with speckled brown plumage in natural grass and soil.', overlap: 'Highest latent k-NN overlap with cicada: 41 mutual cross-validated misclassifications.' },
  { id: 1, wordnetId: 'n02102318', name: 'cocker spaniel', color: '#ff9f43', valCount: 130, testCount: 50, trainCount: 1170, samples: Array.from({ length: 6 }, (_, i) => `/assets/samples/cocker-spaniel-${i + 1}.webp`), description: 'A spaniel breed used as the baseline endpoint for latent traversal and interpolation.', overlap: 'Recorded latent k-NN overlap with Sussex spaniel: 36 mutual misclassifications; 16 TEST Sussex spaniels predicted as cocker spaniel.' },
  { id: 2, wordnetId: 'n02102480', name: 'Sussex spaniel', color: '#55d986', valCount: 130, testCount: 50, trainCount: 1170, samples: Array.from({ length: 6 }, (_, i) => `/assets/samples/sussex-spaniel-${i + 1}.webp`), description: 'A spaniel breed with darker liver coat and high visual similarity to cocker spaniel.', overlap: '16 TEST Sussex spaniels predicted as cocker spaniel (plus 6 reverse = 22 spaniel confusions).' },
  { id: 3, wordnetId: 'n02256656', name: 'cicada', color: '#b483ff', valCount: 130, testCount: 50, trainCount: 1170, samples: [], description: 'An insect class photographed on tree bark and foliage with translucent wings.', overlap: 'Highest latent k-NN overlap with partridge: 41 mutual misclassifications; 8 TEST cicadas predicted as dragonfly.' },
  { id: 4, wordnetId: 'n02268443', name: 'dragonfly', color: '#f472b6', valCount: 130, testCount: 50, trainCount: 1170, samples: [], description: 'An insect class with elongated body and wings against green foliage.', overlap: '8 TEST cicadas predicted as dragonfly; 4 dragonflies predicted as cicada.' },
  { id: 5, wordnetId: 'n02859443', name: 'boathouse', color: '#22d3ee', valCount: 130, testCount: 50, trainCount: 1170, samples: [], description: 'A waterside structure class combining building geometry with sky and water reflections.', overlap: '17 TEST airplane wings and 6 TEST pirate ships predicted as boathouse due to shared blue sky/water backgrounds.' },
  { id: 6, wordnetId: 'n03876231', name: 'paintbrush', color: '#fbbf24', valCount: 130, testCount: 50, trainCount: 1170, samples: [], description: 'A tool class spanning single bristles, studio packs, and indoor painting scenes.', overlap: '9 TEST paintbrushes predicted as cocker spaniel and 5 as dragonfly.' },
  { id: 7, wordnetId: 'n03947888', name: 'pirate', color: '#94a3b8', valCount: 112, testCount: 50, trainCount: 1006, samples: [], description: 'A pirate ship (masted sailing vessel on open sea/sky) — the only class below 1,300 source samples.', overlap: 'Recorded latent k-NN overlap with wing: 39 mutual misclassifications; 6 TEST pirate ships predicted as boathouse.' },
  { id: 8, wordnetId: 'n04592741', name: 'wing', color: '#fb7185', valCount: 130, testCount: 50, trainCount: 1170, samples: [], description: 'An aircraft wing photographed against blue sky, clouds, or tarmac.', overlap: 'Largest single TEST confusion: 17 TEST wings predicted as boathouse (50% recall); 39 mutual latent k-NN errors with pirate.' },
  { id: 9, wordnetId: 'n07684084', name: 'French loaf', color: '#a3e635', valCount: 130, testCount: 50, trainCount: 1170, samples: ['/assets/samples/french-loaf-endpoint.webp'], description: 'A bread class with warm crust tones; second endpoint of the primary latent interpolation.', overlap: 'Cleanly separated in fine-tuned UMAP and 84% TEST accuracy (42/50).' },
];

export const CLASS_NAMES = classes.map((item) => item.name);
export const SAMPLE_IMAGES = classes.flatMap((item) => item.samples.map((src, index) => ({ src, name: `${item.name.replaceAll(' ', '-')}-${index + 1}.webp`, class: item.name })));

export interface VAERun {
  name: string;
  short: string;
  latentDim: number;
  beta: number;
  warmup: boolean;
  epochs: number;
  bestEpoch: number;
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
  { name: 'exp1_baseline', short: 'Baseline', latentDim: 128, beta: 1, warmup: false, epochs: 50, bestEpoch: 50, valMse: 0.011007, valReconBce: 6969.581032, valKl: 105.085478, valNegElbo: 7074.666510, activeUnits: 128, trainTimeS: 1086.847498, peakGpuMemMb: 2301.287109, params: 15287619, selected: true },
  { name: 'exp2_latent32', short: 'Latent 32', latentDim: 32, beta: 1, warmup: false, epochs: 50, bestEpoch: 25, valMse: 0.016450, valReconBce: 7125.633158, valKl: 66.834550, valNegElbo: 7192.467709, activeUnits: 32, trainTimeS: 1077.420846, peakGpuMemMb: 2120.448242, params: 12928131 },
  { name: 'exp3_latent256', short: 'Latent 256', latentDim: 256, beta: 1, warmup: false, epochs: 50, bestEpoch: 50, valMse: 0.011316, valReconBce: 6976.579207, valKl: 103.631730, valNegElbo: 7080.210937, activeUnits: 256, trainTimeS: 1095.335730, peakGpuMemMb: 2184.790039, params: 18433603 },
  { name: 'exp4_beta0.5', short: 'β = 0.5', latentDim: 128, beta: 0.5, warmup: false, epochs: 50, bestEpoch: 45, valMse: 0.009607, valReconBce: 6922.715257, valKl: 157.843824, valNegElbo: 7080.559081, activeUnits: 128, trainTimeS: 1061.807871, peakGpuMemMb: 2153.599609, params: 15287619 },
  { name: 'exp5_beta4', short: 'β = 4', latentDim: 128, beta: 4, warmup: false, epochs: 50, bestEpoch: 50, valMse: 0.015707, valReconBce: 7119.805490, valKl: 41.727757, valNegElbo: 7161.533247, activeUnits: 128, trainTimeS: 1065.729513, peakGpuMemMb: 2153.599609, params: 15287619 },
  { name: 'exp6_warmup', short: 'KL warm-up', latentDim: 128, beta: 1, warmup: true, epochs: 50, bestEpoch: 50, valMse: 0.011142, valReconBce: 6975.105518, valKl: 106.696954, valNegElbo: 7081.802472, activeUnits: 128, trainTimeS: 1064.616513, peakGpuMemMb: 2153.599609, params: 15287619 },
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
  { method: 'linear_probe', label: 'Frozen encoder + linear probe', short: 'Linear probe', color: '#38bdf8', labels: 100, valAcc: 0.422, valAccStd: 0.005, valF1: 0.417, valF1Std: 0.005, testAcc: 0.381, testAccStd: 0.006, testF1: 0.380, testF1Std: 0.006, trainableParams: 1290, totalParams: 10081098, trainTimeS: 3.1, inferMs: 0.331, peakGpuMemMb: 368.0 },
  { method: 'mlp_probe', label: 'Frozen encoder + MLP probe', short: 'MLP probe', color: '#a78bfa', labels: 100, valAcc: 0.470, valAccStd: 0.009, valF1: 0.469, valF1Std: 0.009, testAcc: 0.439, testAccStd: 0.006, testF1: 0.437, testF1Std: 0.008, trainableParams: 35594, totalParams: 10115402, trainTimeS: 5.0, inferMs: 0.337, peakGpuMemMb: 369.0 },
  { method: 'finetuned_encoder', label: 'Fine-tuned encoder', short: 'Fine-tuned', color: '#34d399', labels: 100, valAcc: 0.725, valAccStd: 0.004, valF1: 0.725, valF1Std: 0.004, testAcc: 0.684, testAccStd: 0.016, testF1: 0.683, testF1Std: 0.015, trainableParams: 10081098, totalParams: 10081098, trainTimeS: 355.5, inferMs: 0.330, peakGpuMemMb: 1552.0 },
  { method: 'supervised_baseline', label: 'Supervised baseline', short: 'Supervised', color: '#fb923c', labels: 100, valAcc: 0.724, valAccStd: 0.015, valF1: 0.725, valF1Std: 0.015, testAcc: 0.696, testAccStd: 0.016, testF1: 0.695, testF1Std: 0.013, trainableParams: 10081098, totalParams: 10081098, trainTimeS: 220.6, inferMs: 0.358, peakGpuMemMb: 1553.0 },
  { method: 'pretrained_reference', label: 'ImageNet-pretrained ResNet-18 reference', short: 'Pretrained ref.', color: '#f472b6', labels: 100, valAcc: null, valAccStd: null, valF1: null, valF1Std: null, testAcc: 0.934, testAccStd: 0, testF1: 0.934, testF1Std: 0, trainableParams: 11181642, totalParams: 11181642, trainTimeS: 479.0, inferMs: 1.273, peakGpuMemMb: 2194.0 },
  { method: 'linear_probe', label: 'Frozen encoder + linear probe', short: 'Linear probe', color: '#38bdf8', labels: 10, valAcc: 0.326, valAccStd: 0.003, valF1: 0.323, valF1Std: 0.005, testAcc: 0.279, testAccStd: 0.008, testF1: 0.274, testF1Std: 0.009, trainableParams: 1290, totalParams: 10081098, trainTimeS: 1.9, inferMs: 0.334, peakGpuMemMb: 368.0 },
  { method: 'mlp_probe', label: 'Frozen encoder + MLP probe', short: 'MLP probe', color: '#a78bfa', labels: 10, valAcc: 0.342, valAccStd: 0.004, valF1: 0.341, valF1Std: 0.003, testAcc: 0.323, testAccStd: 0.008, testF1: 0.321, testF1Std: 0.009, trainableParams: 35594, totalParams: 10115402, trainTimeS: 3.6, inferMs: 0.344, peakGpuMemMb: 369.0 },
  { method: 'finetuned_encoder', label: 'Fine-tuned encoder', short: 'Fine-tuned', color: '#34d399', labels: 10, valAcc: 0.455, valAccStd: 0.016, valF1: 0.453, valF1Std: 0.015, testAcc: 0.401, testAccStd: 0.007, testF1: 0.398, testF1Std: 0.004, trainableParams: 10081098, totalParams: 10081098, trainTimeS: 286.6, inferMs: 0.327, peakGpuMemMb: 1552.0 },
  { method: 'supervised_baseline', label: 'Supervised baseline', short: 'Supervised', color: '#fb923c', labels: 10, valAcc: 0.489, valAccStd: 0.002, valF1: 0.482, valF1Std: 0.004, testAcc: 0.450, testAccStd: 0.014, testF1: 0.449, testF1Std: 0.013, trainableParams: 10081098, totalParams: 10081098, trainTimeS: 332.1, inferMs: 0.361, peakGpuMemMb: 1551.0 },
];

export const classifierMethods = [
  { method: 'linear_probe', title: 'Frozen encoder + linear probe', tag: 'Linear features', color: '#38bdf8', trainable: '1,290 head parameters', init: 'Selected VAE encoder + new linear head', representation: 'Standardized posterior mean μ (128-D)', loss: 'Cross-entropy', note: 'The encoder is frozen. A deterministic affine readout tests whether class information is linearly accessible.' },
  { method: 'mlp_probe', title: 'Frozen encoder + MLP probe', short: 'MLP probe', color: '#a78bfa', trainable: '35,594 head parameters (h=256)', init: 'Selected VAE encoder + 128→256→10 MLP', representation: 'Standardized posterior mean μ (128-D)', loss: 'Cross-entropy', note: 'One hidden layer (256 units, ReLU) adds nonlinear capacity without altering encoder weights.' },
  { method: 'finetuned_encoder', title: 'Fine-tuned encoder', color: '#34d399', trainable: '10,081,098 parameters', init: 'Selected VAE encoder + new linear head', representation: 'Posterior mean μ after end-to-end adaptation', loss: 'Cross-entropy', note: 'Labels adjust the encoder and the head together; the decoder and VAE loss are not used in this phase.' },
  { method: 'supervised_baseline', title: 'Supervised baseline', color: '#fb923c', trainable: '10,081,098 parameters', init: 'Same encoder architecture, random weights', representation: 'Posterior mean μ learned only from labels', loss: 'Cross-entropy', note: 'Isolates the value of unsupervised VAE pretraining under the exact same architecture, augmentation, and 3,000-step early-stopping budget.' },
  { method: 'pretrained_reference', title: 'Pretrained reference', color: '#f472b6', trainable: '11,181,642 parameters', init: 'ResNet-18 IMAGENET1K_V1 + new 10-class head', representation: '512-D ResNet feature vector', loss: 'Cross-entropy', note: '64×64 inputs are bilinearly upsampled to 224×224 and ImageNet-normalized. VAL is masked due to ILSVRC-2012 pretraining overlap; TEST only.' },
];

export const trainingConfig = {
  seed: 42,
  epochs: 50,
  batchSize: 128,
  learningRate: 5e-4,
  optimizer: 'Adam',
  scheduler: 'CosineAnnealingLR(T_max=50, eta_min=1e-5)',
  gradientClip: 1.0,
  stepsPerEpoch: 90,
  totalSteps: 4500,
  warmupSteps: 900,
  warmupEpochs: 10,
  augmentation: 'Independent horizontal flip with probability 0.5 per image',
  checkpoint: 'Weights, optimizer, scheduler, epoch, step, history, timing, peak memory and RNG state',
  validation: 'Every epoch; fixed evaluation noise seed 0; β = 1 for negative ELBO',
};

export const classifierConfig = {
  seeds: [0, 1, 2],
  steps: 3000,
  batch: 128,
  evalEvery: 150,
  earlyStopPatience: '5 checks (750 steps)',
  optimizer: 'AdamW',
  weightDecay: 1e-4,
  probeLr: 1e-2,
  mlp: { lr: 3e-4, hidden: 256 },
  finetune: { encoderLr: 3e-4, headLr: 1e-3 },
  baseline: { encoderLr: 3e-4, headLr: 3e-4 },
  labelled10Percent: 1154,
  subsetRule: 'Persistent stratified 10% subset (SHA-256 77cb489b1adf262c), 100% identical across seeds 0, 1, 2',
};

export const confusionMatrix = [
  [43, 1, 1, 3, 0, 2, 0, 0, 0, 0],
  [1, 38, 6, 0, 0, 1, 3, 0, 0, 1],
  [1, 16, 27, 0, 0, 5, 1, 0, 0, 0],
  [1, 1, 1, 37, 8, 0, 2, 0, 0, 0],
  [3, 0, 0, 4, 34, 2, 3, 1, 1, 2],
  [1, 1, 0, 2, 2, 41, 0, 1, 1, 1],
  [3, 9, 0, 3, 5, 0, 26, 1, 0, 3],
  [0, 1, 0, 1, 0, 6, 0, 41, 1, 0],
  [1, 0, 1, 1, 1, 17, 3, 1, 25, 0],
  [0, 4, 1, 0, 0, 2, 1, 0, 0, 42],
];

export const confusionMeta = {
  method: 'supervised_baseline',
  labels: 100,
  seed: 0,
  testAcc: 0.708,
  testF1: 0.708,
  correctCount: 354,
  reason: 'Locked strictly on VAL macro-F1 prior to deferred single-pass TEST evaluation (pretrained reference excluded).',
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
  { id: 'R1', requirement: 'Ten assigned ImageNet classes', deliverable: 'Table 1.1: classes and splits', implementation: 'CLASS_NAMES + WordNet IDs 0–9 verified in Cell A04', evidence: 'Cells 05, 10–11; PDF p.2, p.4', result: '10 classes; 13,318 images (SHA-256 5798dbf1104037f4)', status: 'implemented' },
  { id: 'R2', requirement: 'Reproducible subset builder and conversion log', deliverable: 'Raw-image extraction script; converted/rejected counts', implementation: 'src/build_subset.py + metadata.json in dataset dir', evidence: 'Cell 10 (A04); PDF p.2, p.4', result: 'Modes converted: L=157, RGB=13,161; Rejected=0', status: 'implemented' },
  { id: 'R3', requirement: 'Stratified 64×64 RGB dataset and index splits', deliverable: 'TRAIN/VAL/TEST index files + 10% stratified index', implementation: 'Shape, dtype, disjointness assertions + persistent train_10pct_idx.npy', evidence: 'Cells 09–10, 35; PDF p.2', result: 'TRAIN 11,536 · VAL 1,282 · TEST 500 · 10% 1,154', status: 'implemented' },
  { id: 'R4', requirement: 'Convolutional VAE from scratch', deliverable: 'μ, log-variance, reparameterization, decoder', implementation: 'Residual Conv VAE (ResBlock + NN×2 decoder upsampling)', evidence: 'Cell 13 (B00); PDF p.3', result: '128-D selected model; 15,287,619 parameters', status: 'implemented' },
  { id: 'R5', requirement: 'Six controlled VAE runs', deliverable: 'Table 1.2', implementation: 'Latent 32/128/256, β 0.5/1/4, warm-up on/off (50 epochs each)', evidence: 'Cells 21–23 (B06–B08); PDF p.3–4', result: 'Six 50-epoch runs; exp1_baseline selected (VAL −ELBO 7,074.67)', status: 'implemented' },
  { id: 'R6', requirement: 'Training curves for reconstruction and KL', deliverable: 'Required figure', implementation: 'Per-epoch train BCE/KL + VAL −ELBO/MSE logged & training_curves.png displayed', evidence: 'Cells 21–22, 24 (B09); PDF p.4', result: '300 epoch rows + training_curves.png & comparison.png embedded', status: 'implemented' },
  { id: 'R7', requirement: 'VAL reconstructions for every class', deliverable: 'Required figure', implementation: 'save_reconstructions() saved & displayed in B09', evidence: 'Cells 20–21, 24 (B09); PDF p.4', result: 'reconstructions_val.png embedded across all 10 classes', status: 'implemented' },
  { id: 'R8', requirement: 'Latent projection colored by class', deliverable: 't-SNE or UMAP figure', implementation: 'Raw Euclidean t-SNE + unscaled PCA cosine t-SNE/UMAP + per-class colored UMAP grid', evidence: 'Cells 27–28, 52; PDF p.3', result: 'All projection figures and 1,282 VAL coordinates embedded', status: 'implemented' },
  { id: 'R9', requirement: 'Traverse active latent dimensions', deliverable: 'Traversal figure', implementation: 'Top active dims [67, 36, 59, 66] traversed ±3 SD', evidence: 'Cell 30 (C04); PDF p.3', result: 'Top-2 and Top-4 traversal grids embedded', status: 'implemented' },
  { id: 'R10', requirement: 'Interpolate between different classes', deliverable: 'Interpolation figure', implementation: 'Latent-mean interpolation for primary & 3 diverse class pairs', evidence: 'Cell 31 (C05); PDF p.3', result: '11-step cocker → French loaf + 3-pair grids embedded', status: 'implemented' },
  { id: 'R11', requirement: 'Identify and explain class overlap', deliverable: 'Examples and discussion', implementation: '5-fold cosine k-NN + symmetric confusion counts + overlap figure', evidence: 'Cell 29 (C03); PDF p.3', result: 'k-NN 0.3284 ± 0.0169; Silhouette −0.0090; partridge ↔ cicada (41)', status: 'implemented' },
  { id: 'R12', requirement: 'Frozen linear and MLP probes', deliverable: 'Table 1.3', implementation: 'TRAIN-standardized μ (128-D); max 8 trials; n=3 seeds', evidence: 'Cells 38, 45, 48; PDF p.3–4', result: 'TEST macro-F1 0.380 ± 0.006 and 0.437 ± 0.008 at 100%', status: 'implemented' },
  { id: 'R13', requirement: 'Fine-tuned encoder and supervised baseline', deliverable: 'Table 1.3', implementation: 'Same encoder architecture; VAE init vs random init; VAL early stopping', evidence: 'Cells 46, 48; PDF p.3–4', result: 'TEST macro-F1 0.683 ± 0.015 vs 0.695 ± 0.013 (VAL tie 0.725 vs 0.725)', status: 'implemented' },
  { id: 'R14', requirement: 'Pretrained reference', deliverable: 'Table 1.3, TEST only', implementation: 'ResNet-18 IMAGENET1K_V1, 64→224 bilinear, VAL masked', evidence: 'Cells 47–48; PDF p.3–4', result: 'TEST accuracy / macro-F1 0.934 (n=1); VAL masked', status: 'implemented' },
  { id: 'R15', requirement: '10% label efficiency study', deliverable: 'Table 1.4', implementation: '1,154 fixed stratified TRAIN labels; 3 identical seeds', evidence: 'Cells 35, 45–46, 48, 50; PDF p.3–4', result: 'Supervised 0.449 ± 0.013 beats fine-tuned 0.398 ± 0.004 at 10%', status: 'implemented' },
  { id: 'R16', requirement: 'Best-classifier TEST confusion matrix', deliverable: 'Required figure and discussion', implementation: 'Locked strictly on VAL macro-F1 (supervised_baseline, seed 0) before TEST', evidence: 'Cells 48, 51 (D12); PDF p.4', result: 'TEST acc/F1 0.708 (354/500); wing → boathouse (17), Sussex → cocker (16)', status: 'implemented' },
  { id: 'R17', requirement: 'Run records, checkpoint hashes and evaluation script', deliverable: 'Auditable results and checkpoints.csv', implementation: 'results/runs/*.json, deliverables_manifest.csv (105 files), SHA-256 helpers', evidence: 'Cells 17, 40–42, 52; PDF p.7', result: 'Run records & manifest generated; external Drive weights linked separately', status: 'partial' },
  { id: 'R18', requirement: 'Git history, predictions, contribution report and final PDF', deliverable: 'Private team repo submission & m1-final tag', implementation: 'predictions.md verified in notebook; Cell 08 Drive-init script must stay off main team repo', evidence: 'Cells 08, 18, 33; PDF p.7–8', result: 'Final PDF report, weekly git contribution chart & m1-final tag completed at repo submission', status: 'partial' },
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
  { term: 'Dataset', simple: 'The collection of examples used for an experiment.', technical: 'A structured set of samples, labels and split indices with a documented provenance.', project: '13,318 RGB images across ten assigned ImageNet classes (SHA-256 5798dbf1104037f4).', section: 'dataset' },
  { term: 'Sample', simple: 'One example, here one image.', technical: 'An indexed observation drawn from the dataset.', project: 'One 64×64×3 uint8 array.', section: 'dataset' },
  { term: 'Class', simple: 'A category an image can belong to.', technical: 'A target label represented by an integer ID and WordNet ID.', project: 'Label 1 is cocker spaniel (n02102318); label 7 is pirate ship (n03947888).', section: 'dataset' },
  { term: 'Label', simple: 'The answer attached to a sample.', technical: 'Supervisory target used by cross-entropy or subset stratification.', project: 'The VAE does not use labels; probes and baselines do.', section: 'dataset' },
  { term: 'RGB', simple: 'Three color channels: red, green and blue.', technical: 'Additive color representation with channel values in [0, 255] for uint8 images.', project: '157 grayscale (L) images were converted to RGB; 0 files rejected.', section: 'pixel-lab' },
  { term: 'Pixel', simple: 'One tiny picture element.', technical: 'A scalar intensity at a spatial coordinate in one channel.', project: 'Each image has 64×64×3 = 12,288 scalar values.', section: 'pixel-lab' },
  { term: 'Array', simple: 'A grid of numbers.', technical: 'An n-dimensional container with a shape and dtype.', project: 'images.npy has shape (13318, 64, 64, 3) uint8.', section: 'pixel-lab' },
  { term: 'Tensor', simple: 'An array a neural network can operate on.', technical: 'A multidimensional object supporting differentiable computation.', project: 'to_tensor returns float32 NCHW tensors in [0, 1].', section: 'pixel-lab' },
  { term: 'Shape', simple: 'The size of each dimension.', technical: 'An ordered tuple describing tensor dimensionality.', project: '(1, 64, 64, 3) becomes (1, 3, 64, 64).', section: 'pixel-lab' },
  { term: 'Data Type', simple: 'The kind of number being stored.', technical: 'The numeric representation controlling precision and range.', project: 'uint8 pixels become float32 values.', section: 'pixel-lab' },
  { term: 'Normalization', simple: 'Rescaling values to a useful range.', technical: 'A deterministic transformation; the VAE divides by 255, while probes standardize μ using TRAIN statistics.', project: 'The pretrained ResNet uses ImageNet channel mean/std instead.', section: 'preprocessing' },
  { term: 'Augmentation', simple: 'A label-preserving variation of training data.', technical: 'A stochastic transformation applied during training to reduce overfitting.', project: 'Each VAE/classifier training image is horizontally flipped with probability 0.5.', section: 'preprocessing' },
  { term: 'CNN', simple: 'A network built from small sliding filters.', technical: 'A convolutional neural network exploiting local spatial structure and weight sharing.', project: 'The VAE encoder has four strided convolutional + ResBlock stages.', section: 'convolution' },
  { term: 'Convolution', simple: 'Sliding a small pattern detector across an image.', technical: 'A local weighted sum between an input patch and a kernel, producing a feature map.', project: 'The first encoder kernel is 4×4 with stride 2 and padding 1.', section: 'convolution' },
  { term: 'Kernel', simple: 'The small grid of weights used in convolution.', technical: 'A learnable filter applied at every valid spatial location.', project: 'ResBlock uses 3×3 kernels with padding 1 and LeakyReLU(0.2).', section: 'convolution' },
  { term: 'Feature Map', simple: 'The pattern responses after a filter.', technical: 'The output activation tensor of a convolutional layer.', project: 'The first encoder feature map has shape (N, 64, 32, 32).', section: 'convolution' },
  { term: 'Encoder', simple: 'The compressor.', technical: 'A network qφ(z|x) parameterizing a diagonal Gaussian posterior in latent space.', project: 'Four residual convolutional stages produce 8,192 features before μ and log-variance heads.', section: 'architecture' },
  { term: 'Decoder', simple: 'The reconstructor.', technical: 'A network pθ(x|z) mapping latent samples back to image space.', project: 'Nearest-neighbor upsampling and ResBlocks reconstruct 64×64 RGB images.', section: 'architecture' },
  { term: 'Latent Space', simple: 'The compact coordinate system learned by the model.', technical: 'The probabilistic space of z governed by the VAE prior and posterior.', project: 'The selected VAE uses a 128-dimensional latent vector.', section: 'latent-space' },
  { term: 'Mean', simple: 'The center of a distribution.', technical: 'μ, the posterior mean for each latent dimension.', project: 'Frozen classifiers use deterministic μ rather than a random z.', section: 'math-lab' },
  { term: 'Variance', simple: 'How spread out a distribution is.', technical: 'σ², the posterior variance; active-unit analysis uses variance of μ across VAL images.', project: 'All 128/128 units exceed VarVAL(μ) > 0.01 in exp1_baseline.', section: 'math-lab' },
  { term: 'Log-Variance', simple: 'Variance expressed on a log scale.', technical: 'ℓ = log σ², predicted directly to keep σ² positive during exponentiation.', project: 'The notebook clamps log-variance to [−10, 10].', section: 'math-lab' },
  { term: 'Sampling', simple: 'Drawing a value from a probability distribution.', technical: 'Selecting z from the diagonal Gaussian posterior.', project: 'Training uses sampled z; validation uses deterministic fixed seed.', section: 'architecture' },
  { term: 'Reparameterization', simple: 'Moving randomness outside the differentiable path.', technical: 'z = μ + σ⊙ε with ε ~ N(0,I), enabling gradients through μ and σ.', project: 'Implemented in VAE.reparameterize (Cell 13).', section: 'architecture', formula: 'z = \\mu + \\sigma \\odot \\epsilon' },
  { term: 'KL Divergence', simple: 'A penalty for moving the posterior away from the prior.', technical: 'Kullback–Leibler divergence between the diagonal Gaussian posterior and standard normal prior.', project: 'Summed over latent dimensions and averaged over the batch.', section: 'math-lab', formula: 'D_{KL}=-\\tfrac12\\sum(1+\\ell-\\mu^2-e^\\ell)' },
  { term: 'Reconstruction Loss', simple: 'How far the rebuilt image is from the input.', technical: 'Summed binary cross-entropy divided by batch size.', project: 'Sums all 12,288 channel-pixels per image (VAL BCE = 6,969.58).', section: 'math-lab', formula: 'L_{rec}=-\\sum[x\\log p+(1-x)\\log(1-p)]' },
  { term: 'ELBO', simple: 'The objective that balances reconstruction and regularity.', technical: 'Evidence lower bound; its negative is reconstruction loss plus KL at β=1.', project: 'exp1_baseline wins with lowest VAL −ELBO = 7,074.67.', section: 'math-lab', formula: '\\mathcal{L}=L_{rec}+\\beta D_{KL}' },
  { term: 'Beta', simple: 'The knob controlling latent regularization.', technical: 'β weights the KL term relative to reconstruction.', project: 'The six runs compare β = 0.5, 1, and 4.', section: 'math-lab' },
  { term: 'Backpropagation', simple: 'Working backward to assign blame for the loss.', technical: 'Automatic differentiation through the computational graph.', project: 'loss.backward() with gradient clipping norm 1.0.', section: 'training' },
  { term: 'Optimizer', simple: 'The rule that updates weights.', technical: 'An iterative parameter-update algorithm using gradients.', project: 'Adam for VAE training; AdamW for classifiers.', section: 'training' },
  { term: 'Gradient', simple: 'The direction in which a parameter affects the loss.', technical: 'The vector of partial derivatives of the objective with respect to parameters.', project: 'VAE gradients are clipped to global norm 1.0.', section: 'training' },
  { term: 'Epoch', simple: 'One pass through the training data.', technical: 'A full traversal of the training index set.', project: '50 epochs per VAE run (90 steps/epoch with drop_last=True).', section: 'training' },
  { term: 'Batch', simple: 'A small group processed together.', technical: 'The subset of samples used for one gradient update.', project: 'VAE and classifier batch size is 128.', section: 'training' },
  { term: 'Validation', simple: 'The data used to make choices.', technical: 'A held-out split for model selection, distinct from final TEST evaluation.', project: 'All selections locked strictly on VAL before deferred TEST evaluation.', section: 'dataset' },
  { term: 'Linear Probe', simple: 'A simple linear classifier on frozen features.', technical: 'An affine map trained on fixed encoder outputs.', project: 'Standardized μ (128→10) reaches 0.380 TEST macro-F1 at 100% labels.', section: 'classification' },
  { term: 'MLP', simple: 'A small nonlinear classifier.', technical: 'A multilayer perceptron with nonlinear activations.', project: '128→256→10 ReLU MLP reaches 0.437 TEST macro-F1 at 100% labels.', section: 'classification' },
  { term: 'Fine-tuning', simple: 'Adjusting a pretrained representation for a new task.', technical: 'End-to-end optimization of encoder and task head from pretrained weights.', project: 'Reaches 0.683 TEST macro-F1 (100%) and 0.398 (10%).', section: 'classification' },
  { term: 'Accuracy', simple: 'The fraction of correct predictions.', technical: 'Top-1 classification accuracy: correct / total.', project: 'Locked best model (supervised_baseline, seed 0) achieves 0.708 TEST accuracy.', section: 'evaluation' },
  { term: 'Macro-F1', simple: 'Average class balance in a single score.', technical: 'Unweighted mean of per-class F1 scores, giving every class equal weight.', project: 'Used for VAL checkpoint lock and pairwise comparisons.', section: 'evaluation', formula: 'F1_c=\\frac{2TP_c}{2TP_c+FP_c+FN_c}' },
  { term: 'Confusion Matrix', simple: 'A table of true versus predicted classes.', technical: 'Counts C[i,j] of true class i predicted as class j.', project: '17 wings predicted as boathouse; 16 Sussex spaniels predicted as cocker spaniel.', section: 'evaluation' },
  { term: 'UMAP', simple: 'A way to draw a high-dimensional map in 2D.', technical: 'A nonlinear manifold approximation preserving local neighborhood structure.', project: 'Cell 52 compares unsupervised VAE vs fine-tuned semantic clustering.', section: 'latent-space' },
  { term: 't-SNE', simple: 'Another 2D map that keeps nearby points nearby.', technical: 'A probabilistic embedding minimizing Kullback–Leibler divergence between pairwise similarities.', project: '1,282 recorded VAL coordinates are interactive in Chapter 04.', section: 'latent-space' },
  { term: 'Latent Traversal', simple: 'Moving along one latent coordinate.', technical: 'Changing zᵢ while holding all other coordinates fixed, then decoding.', project: 'Top active dims [67, 36, 59, 66] traversed from −3 to +3 SD.', section: 'traversal' },
  { term: 'Latent Interpolation', simple: 'Taking a path between two latent vectors.', technical: 'z(t) = (1−t)zA + t zB, followed by decoding.', project: 'Primary pair cocker spaniel → French loaf + 2 additional pairs.', section: 'interpolation', formula: 'z(t)=(1-t)z_A+t z_B' },
  { term: 'Data Leakage', simple: 'Letting evaluation information influence training decisions.', technical: 'Any dependence of fitting or model selection on held-out data or statistics.', project: 'Enforced deferred TEST evaluation and masked ResNet-18 VAL.', section: 'dataset' },
];
