import { classes, classifierMetrics, vaeRuns } from './project';

export interface HyperparameterTrial {
  method: 'linear_probe' | 'mlp_probe' | 'finetuned_encoder' | 'supervised_baseline';
  methodLabel: string;
  trial: number;
  maxTrials: number;
  settings: string;
  valAcc: number;
  valF1: number;
  chosen?: boolean;
}

export const hyperparameterTrials: HyperparameterTrial[] = [
  { method: 'linear_probe', methodLabel: 'Linear probe', trial: 1, maxTrials: 8, settings: 'lr = 0.001', valAcc: 0.436, valF1: 0.427 },
  { method: 'linear_probe', methodLabel: 'Linear probe', trial: 2, maxTrials: 8, settings: 'lr = 0.0003', valAcc: 0.421, valF1: 0.405 },
  { method: 'linear_probe', methodLabel: 'Linear probe', trial: 3, maxTrials: 8, settings: 'lr = 0.003', valAcc: 0.444, valF1: 0.438, chosen: true },
  { method: 'linear_probe', methodLabel: 'Linear probe', trial: 4, maxTrials: 8, settings: 'lr = 0.01', valAcc: 0.435, valF1: 0.430 },

  { method: 'mlp_probe', methodLabel: 'MLP probe', trial: 1, maxTrials: 8, settings: 'lr = 0.001, hidden = 256', valAcc: 0.509, valF1: 0.507 },
  { method: 'mlp_probe', methodLabel: 'MLP probe', trial: 2, maxTrials: 8, settings: 'lr = 0.0003, hidden = 256', valAcc: 0.484, valF1: 0.480 },
  { method: 'mlp_probe', methodLabel: 'MLP probe', trial: 3, maxTrials: 8, settings: 'lr = 0.003, hidden = 256', valAcc: 0.501, valF1: 0.502 },
  { method: 'mlp_probe', methodLabel: 'MLP probe', trial: 4, maxTrials: 8, settings: 'lr = 0.001, hidden = 512', valAcc: 0.510, valF1: 0.511, chosen: true },

  { method: 'finetuned_encoder', methodLabel: 'Fine-tuned encoder', trial: 1, maxTrials: 8, settings: 'lr_enc = 0.0001, lr_head = 0.001', valAcc: 0.689, valF1: 0.692 },
  { method: 'finetuned_encoder', methodLabel: 'Fine-tuned encoder', trial: 2, maxTrials: 8, settings: 'lr_enc = 0.0003, lr_head = 0.001', valAcc: 0.718, valF1: 0.716, chosen: true },
  { method: 'finetuned_encoder', methodLabel: 'Fine-tuned encoder', trial: 3, maxTrials: 8, settings: 'lr_enc = 0.001, lr_head = 0.001', valAcc: 0.692, valF1: 0.697 },
  { method: 'finetuned_encoder', methodLabel: 'Fine-tuned encoder', trial: 4, maxTrials: 8, settings: 'lr_enc = 3e-5, lr_head = 0.001', valAcc: 0.617, valF1: 0.621 },

  { method: 'supervised_baseline', methodLabel: 'Supervised baseline', trial: 1, maxTrials: 8, settings: 'lr_enc = 0.001, lr_head = 0.001', valAcc: 0.724, valF1: 0.726 },
  { method: 'supervised_baseline', methodLabel: 'Supervised baseline', trial: 2, maxTrials: 8, settings: 'lr_enc = 0.0003, lr_head = 0.0003', valAcc: 0.743, valF1: 0.746, chosen: true },
  { method: 'supervised_baseline', methodLabel: 'Supervised baseline', trial: 3, maxTrials: 8, settings: 'lr_enc = 0.003, lr_head = 0.003', valAcc: 0.699, valF1: 0.702 },
];

export interface DefenseQuestion {
  id: string;
  question: string;
  rubricRef: string;
  answer: string;
  evidence: string;
}

export const defenseQuestions: DefenseQuestion[] = [
  {
    id: 'q-likelihood',
    question: 'What likelihood do you assume for the reconstruction term, and how are BCE and KL scaled?',
    rubricRef: 'PDF Page 3 · Section 1 (VAE)',
    answer:
      'Pixels normalized to [0, 1] are modeled with a factorized Bernoulli likelihood surrogate via binary cross-entropy. Both BCE (summed over all 3×64×64 = 12,288 channel-pixels) and KL (summed over all d latent units) are summed per image and averaged over the batch (reduction="sum" / batch_size), putting reconstruction and KL on a common per-image scale.',
    evidence: 'Cell 3 (vae_model.py) · VAL −ELBO ≈ 7,073.88 at β = 1.',
  },
  {
    id: 'q-mean-vs-z',
    question: 'Why do frozen probes train on the posterior mean μ rather than a sampled latent vector z?',
    rubricRef: 'PDF Page 3 · Section 3 (Frozen encoder)',
    answer:
      'Using μ removes stochastic sampling variance ε ~ N(0, I) from downstream feature extraction, yielding deterministic, reproducible representations for each image while preserving the learned encoder center of mass. Features are standardized using TRAIN-only mean and standard deviation before probe fitting.',
    evidence: 'Cell 57–58 · Linear probe 0.374 TEST F1; MLP probe 0.460 TEST F1.',
  },
  {
    id: 'q-resnet-val',
    question: 'Why are the pretrained ResNet-18 VAL scores withheld and treated only as an upper reference?',
    rubricRef: 'PDF Page 3 · Section 3 (Pretrained reference)',
    answer:
      'ImageNet-1k pretrained weights (IMAGENET1K_V1) were trained on the full ILSVRC-2012 training set, which overlaps with our TRAIN and VAL splits. Reporting VAL accuracy (0.960) as a model-selection competitor would violate split hygiene, so ResNet-18 is evaluated on TEST only (0.924) as an upper reference.',
    evidence: 'Cell 60 · ResNet-18 64→224 bilinear · TEST acc/F1 0.924.',
  },
  {
    id: 'q-cost-quality',
    question: 'What is the quality-versus-compute trade-off across probes, fine-tuning, and supervised training?',
    rubricRef: 'PDF Page 4 · Table 1.3 & Page 8 (Discussion)',
    answer:
      'Frozen linear and MLP probes train only 1,290 and 71,178 parameters in 4.4 s and 5.4 s (367–370 MB GPU) to reach 0.374 and 0.460 TEST macro-F1. End-to-end fine-tuning and supervised training require ~372 s and ~1,550 MB GPU to adapt 10.08M weights, reaching 0.666 and 0.721 TEST macro-F1.',
    evidence: 'project.ts classifierMetrics · Tesla T4 measurements.',
  },
  {
    id: 'q-label-eff',
    question: 'Does VAE pretraining help at 10% labels versus 100% labels?',
    rubricRef: 'PDF Page 3–4 · Label efficiency & Table 1.4',
    answer:
      'At 100% labels (11,536), supervised training outperforms VAE fine-tuning (0.721 vs 0.666 TEST macro-F1). At 10% labels (1,154 stratified), fine-tuning (0.425 ± 0.023 F1) and supervised baseline (0.439 ± 0.034 F1) overlap within 3-seed standard deviation, so neither is claimed superior under the stated spread rule.',
    evidence: 'Cells 58–59, 62 · 3 seeds on identical 10% stratified subset.',
  },
];

export interface OfficialTableData {
  id: 't1_1' | 't1_2' | 't1_3' | 't1_4';
  title: string;
  subtitle: string;
  caption: string;
  latexLabel: string;
  headers: string[];
  rows: string[][];
}

export function getOfficialMilestoneTables(): OfficialTableData[] {
  const t1_1: OfficialTableData = {
    id: 't1_1',
    title: 'Table 1.1 · Dataset',
    subtitle: 'Ten assigned ImageNet classes and split counts (VAL & TEST recorded; per-class TRAIN unavailable)',
    caption: 'Milestone 1 Dataset Classes and Splits',
    latexLabel: 'tab:m1_dataset',
    headers: ['ID', 'Class', 'VAL', 'TEST', 'TRAIN (per-class)', 'Recorded Overlap Note'],
    rows: classes.map((c) => [
      String(c.id),
      c.name,
      String(c.valCount),
      String(c.testCount),
      c.trainCount === null ? 'Not exported' : String(c.trainCount),
      c.overlap ?? '—',
    ]),
  };

  const t1_2: OfficialTableData = {
    id: 't1_2',
    title: 'Table 1.2 · VAE Settings',
    subtitle: 'Six controlled 50-epoch runs; selected model marked by lowest VAL −ELBO (β = 1)',
    caption: 'Milestone 1 Controlled VAE Experiments (50 Epochs, Tesla T4)',
    latexLabel: 'tab:m1_vae',
    headers: ['Run', 'z', 'β', 'Warm-up', 'VAL MSE', 'VAL BCE', 'VAL KL', 'VAL −ELBO', 'Active', 'Time (s)', 'GPU (MB)', 'Selected'],
    rows: vaeRuns.map((r) => [
      r.name,
      String(r.latentDim),
      String(r.beta),
      r.warmup ? 'Yes' : 'No',
      r.valMse.toFixed(6),
      r.valReconBce.toFixed(2),
      r.valKl.toFixed(2),
      r.valNegElbo.toFixed(2),
      `${r.activeUnits}/${r.latentDim}`,
      r.trainTimeS.toFixed(1),
      r.peakGpuMemMb.toFixed(0),
      r.selected ? 'Yes' : 'No',
    ]),
  };

  const t1_3: OfficialTableData = {
    id: 't1_3',
    title: 'Table 1.3 · Classifiers (100%)',
    subtitle: 'All required classifiers at 100% labels (VAL withheld for pretrained ResNet-18)',
    caption: 'Milestone 1 Classifier Comparison at 100% Labels',
    latexLabel: 'tab:m1_classifiers',
    headers: ['Method', 'VAL Acc', 'VAL Macro-F1', 'TEST Acc', 'TEST Macro-F1', 'Trainable Params', 'Train Time (s)', 'Infer (ms)', 'GPU (MB)'],
    rows: classifierMetrics
      .filter((m) => m.labels === 100)
      .map((m) => [
        m.short,
        m.valAcc === null ? 'Withheld' : `${m.valAcc.toFixed(3)} ± ${m.valAccStd?.toFixed(3)}`,
        m.valF1 === null ? 'Withheld' : `${m.valF1.toFixed(3)} ± ${m.valF1Std?.toFixed(3)}`,
        `${m.testAcc.toFixed(3)} ± ${m.testAccStd.toFixed(3)}`,
        `${m.testF1.toFixed(3)} ± ${m.testF1Std.toFixed(3)}`,
        m.trainableParams.toLocaleString('en-US'),
        m.trainTimeS.toFixed(1),
        m.inferMs.toFixed(3),
        String(m.peakGpuMemMb),
      ]),
  };

  const t1_4: OfficialTableData = {
    id: 't1_4',
    title: 'Table 1.4 · Label Efficiency',
    subtitle: '10% (1,154 labels, 3 seeds) side-by-side with 100% results from Table 1.3',
    caption: 'Milestone 1 Label Efficiency (10% vs 100% Labels)',
    latexLabel: 'tab:m1_label_efficiency',
    headers: ['Method', 'Budget', 'VAL Acc', 'VAL Macro-F1', 'TEST Acc', 'TEST Macro-F1'],
    rows: classifierMetrics
      .filter((m) => m.method !== 'pretrained_reference')
      .map((m) => [
        m.short,
        `${m.labels}%`,
        m.valAcc === null ? '—' : `${m.valAcc.toFixed(3)} ± ${m.valAccStd?.toFixed(3)}`,
        m.valF1 === null ? '—' : `${m.valF1.toFixed(3)} ± ${m.valF1Std?.toFixed(3)}`,
        `${m.testAcc.toFixed(3)} ± ${m.testAccStd.toFixed(3)}`,
        `${m.testF1.toFixed(3)} ± ${m.testF1Std.toFixed(3)}`,
      ]),
  };

  return [t1_1, t1_2, t1_3, t1_4];
}

function csvEscape(cell: string): string {
  if (/[",\n]/.test(cell)) return `"${cell.replaceAll('"', '""')}"`;
  return cell;
}

export function tableToCsv(headers: string[], rows: string[][]): string {
  return [headers, ...rows].map((row) => row.map(csvEscape).join(',')).join('\n');
}

function latexEscape(text: string): string {
  return text
    .replaceAll('\\', '\\textbackslash{}')
    .replaceAll('&', '\\&')
    .replaceAll('%', '\\%')
    .replaceAll('_', '\\_')
    .replaceAll('±', '$\\pm$')
    .replaceAll('−', '-')
    .replaceAll('β', '$\\beta$');
}

export function tableToLatex(caption: string, label: string, headers: string[], rows: string[][]): string {
  const cols = 'l'.repeat(headers.length);
  const head = headers.map(latexEscape).join(' & ') + ' \\\\';
  const body = rows.map((r) => r.map(latexEscape).join(' & ') + ' \\\\').join('\n    ');
  return [
    '\\begin{table}[htbp]',
    '  \\centering',
    `  \\caption{${latexEscape(caption)}}`,
    `  \\label{${label}}`,
    `  \\begin{tabular}{${cols}}`,
    '    \\toprule',
    `    ${head}`,
    '    \\midrule',
    `    ${body}`,
    '    \\bottomrule',
    '  \\end{tabular}',
    '\\end{table}',
  ].join('\n');
}
