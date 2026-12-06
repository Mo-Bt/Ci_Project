import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  BrainCircuit,
  Database,
  EyeOff,
  Gauge,
  GitBranch,
  Image as ImageIcon,
  Layers3,
  ScanSearch,
  Sparkles,
} from 'lucide-react';
import { classes, classifierMetrics, project, vaeRuns } from '../../data/project';
import { pipelineStages } from '../../data/architecture';
import { type ChapterId } from '../../data/chapters';
import { assetUrl } from '../../utils/assets';
import {
  AnimatedMetric,
  Callout,
  EvidenceBadge,
  FigureCard,
  MathFormula,
  SectionHeader,
  SpotlightCard,
} from '../ui/primitives';

const linearProbe = classifierMetrics.find((item) => item.method === 'linear_probe' && item.labels === 100)!;
const fineTuned = classifierMetrics.find((item) => item.method === 'finetuned_encoder' && item.labels === 100)!;
const supervised = classifierMetrics.find((item) => item.method === 'supervised_baseline' && item.labels === 100)!;
const selectedVae = vaeRuns.find((item) => item.selected)!;

type FlowNodeId = 'input' | 'encoder' | 'bottleneck' | 'decoder' | 'output' | 'probe';

const FLOW_NODES: {
  id: FlowNodeId;
  step: string;
  title: string;
  shape: string;
  summary: string;
  formula: string;
}[] = [
  {
    id: 'input',
    step: '01',
    title: '64×64 RGB Input',
    shape: '(N, 3, 64, 64)',
    summary: 'Normalized float32 tensors in [0, 1] without mean/std ImageNet shifting.',
    formula: 'x \\in [0,1]^{3\\times 64\\times 64}',
  },
  {
    id: 'encoder',
    step: '02',
    title: 'Residual Conv Encoder',
    shape: '4 stages → 8,192',
    summary: 'Four strided 4×4 conv + ResidualBlock stages compress spatial resolution 64→32→16→8→4.',
    formula: 'h = \\mathrm{Enc}_\\phi(x) \\in \\mathbb{R}^{512\\times 4\\times 4}',
  },
  {
    id: 'bottleneck',
    step: '03',
    title: 'Gaussian Bottleneck',
    shape: 'μ, log σ² ∈ ℝ¹²⁸',
    summary: 'Diagonal Gaussian posterior sampled differentiably via reparameterization.',
    formula: 'z = \\mu + e^{\\ell/2} \\odot \\varepsilon,\\; \\varepsilon \\sim \\mathcal{N}(0,I)',
  },
  {
    id: 'decoder',
    step: '04',
    title: 'NN×2 Residual Decoder',
    shape: '4→8→16→32→64',
    summary: 'Nearest-neighbor upsampling + 3×3 residual stages avoid transposed-conv checkerboards.',
    formula: '\\hat{x} = \\sigma(\\mathrm{Dec}_\\theta(z))',
  },
  {
    id: 'output',
    step: '05',
    title: 'Reconstruction',
    shape: 'VAL MSE 0.0109',
    summary: 'Per-image summed BCE surrogate + KL divergence minimizes VAL −ELBO = 7,073.88.',
    formula: '\\mathcal{L} = L_{BCE}(x, \\hat{x}) + \\beta D_{KL}',
  },
  {
    id: 'probe',
    step: '06',
    title: 'Downstream Probes',
    shape: '10 classes',
    summary: 'Frozen μ probes & fine-tuned encoder test whether unsupervised features transfer.',
    formula: '\\hat{y} = \\mathrm{softmax}(W\\mu + b)',
  },
];

export function OverviewChapter({
  onNavigate,
}: {
  onNavigate: (chapter: ChapterId, sectionId?: string) => void;
}) {
  const [activeNode, setActiveNode] = useState<FlowNodeId>('bottleneck');
  const [activeStage, setActiveStage] = useState('vae');
  const [selectedClass, setSelectedClass] = useState(1);
  const [miniPoints, setMiniPoints] = useState<{ x: number; y: number; label: number }[]>([]);

  useEffect(() => {
    fetch(assetUrl('/data/latents-meta.json'))
      .then((res) => res.json())
      .then((data) => setMiniPoints((data.points ?? []).slice(0, 180)))
      .catch(() => setMiniPoints([]));
  }, []);

  const nodeInfo = FLOW_NODES.find((n) => n.id === activeNode)!;
  const stage = pipelineStages.find((item) => item.id === activeStage)!;
  const currentClass = classes[selectedClass];

  return (
    <div className="chapter-sections">
      {/* SECTION 01: HERO + EXECUTIVE RESEARCH VERDICT */}
      <section id="overview" className="section-block stack-lg">
        <div className="hero-grid">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div className="eyebrow">
              <span>AIN SHAMS UNIVERSITY · CSE473 · FALL 2026</span>
              <span>MECHATRONICS ENGINEERING · MILESTONE 1</span>
            </div>
            <h1>
              Learning <span className="gradient-text">ImageNet</span>
              <br />
              without class labels.
            </h1>
            <p className="section-lead" style={{ marginTop: 18 }}>
              A complete, interactive investigation of convolutional Variational Autoencoders, latent geometry,
              and downstream classification across 13,318 RGB images.
            </p>
            <div className="hero-question-box">
              <strong style={{ display: 'block', marginBottom: 4, color: 'var(--accent)' }}>
                Central Research Question
              </strong>
              {project.question}
            </div>
            <div className="row-wrap" style={{ marginTop: 24 }}>
              <button
                type="button"
                className="btn primary"
                onClick={() => onNavigate('labs', 'pixel-lab')}
              >
                <span>Open Interactive Vision Labs</span>
                <ArrowRight size={18} />
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => onNavigate('classification', 'evaluation')}
              >
                <span>Inspect Measured Results</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </motion.div>

          {/* Interactive VAE Architecture Flow Card */}
          <motion.div
            className="vae-flow-stage"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
          >
            <div className="spread">
              <div>
                <div className="eyebrow" style={{ marginBottom: 4 }}>
                  <span>INTERACTIVE ARCHITECTURE</span>
                </div>
                <h3>Trace the VAE Dataflow</h3>
              </div>
              <EvidenceBadge kind="actual">Cell 4 · 15.29M params</EvidenceBadge>
            </div>

            <div className="vae-flow-nodes" role="tablist" aria-label="VAE dataflow stages">
              {FLOW_NODES.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  role="tab"
                  aria-selected={activeNode === node.id}
                  className={`vae-node-btn ${activeNode === node.id ? 'active' : ''}`}
                  onClick={() => setActiveNode(node.id)}
                >
                  {node.id === 'input' && (
                    <img src={assetUrl('/assets/samples/cocker-spaniel-1.webp')} alt="Input sample" />
                  )}
                  {node.id === 'output' && (
                    <img src={assetUrl('/assets/interpolation/cocker-loaf-0.webp')} alt="Decoder output" />
                  )}
                  {node.id === 'bottleneck' && miniPoints.length > 0 && (
                    <svg viewBox="0 0 80 64" width="64" height="52" style={{ marginBottom: 6 }} aria-hidden="true">
                      <circle cx="40" cy="32" r="26" fill="none" stroke="var(--border-strong)" strokeDasharray="3 3" />
                      {miniPoints.slice(0, 70).map((pt, i) => (
                        <circle
                          key={i}
                          cx={40 + Math.max(-24, Math.min(24, pt.x * 1.4))}
                          cy={32 + Math.max(-24, Math.min(24, pt.y * 1.4))}
                          r="1.8"
                          fill={classes[pt.label]?.color ?? '#38bdf8'}
                        />
                      ))}
                    </svg>
                  )}
                  <div className="caption mono" style={{ color: 'var(--accent)' }}>
                    {node.step}
                  </div>
                  <strong style={{ display: 'block', fontSize: '1rem' }}>{node.title}</strong>
                  <span className="caption mono">{node.shape}</span>
                </button>
              ))}
            </div>

            <div className="vae-node-inspector" key={nodeInfo.id}>
              <div className="spread" style={{ marginBottom: 8 }}>
                <strong>
                  Stage {nodeInfo.step}: {nodeInfo.title}
                </strong>
                <span className="evidence-badge info">{nodeInfo.shape}</span>
              </div>
              <p className="small" style={{ marginBottom: 12 }}>
                {nodeInfo.summary}
              </p>
              <div className="math-box" style={{ padding: '10px 14px' }}>
                <MathFormula formula={nodeInfo.formula} />
              </div>
            </div>
          </motion.div>
        </div>

        {/* 5 Key Metrics Strip */}
        <div className="hero-kpis">
          <div className="hero-kpi">
            <strong>
              <AnimatedMetric value={13318} />
            </strong>
            <span>64×64 RGB Images</span>
          </div>
          <div className="hero-kpi">
            <strong>
              <AnimatedMetric value={10} />
            </strong>
            <span>ImageNet Classes</span>
          </div>
          <div className="hero-kpi">
            <strong>
              <AnimatedMetric value={6} />
            </strong>
            <span>50-Epoch VAE Runs</span>
          </div>
          <div className="hero-kpi">
            <strong>128-D</strong>
            <span>Selected Latent μ</span>
          </div>
          <div className="hero-kpi">
            <strong>
              <AnimatedMetric value={0.708} decimals={3} />
            </strong>
            <span>Locked TEST Acc</span>
          </div>
        </div>

        {/* Executive Verdict Bento */}
        <div>
          <div className="eyebrow">
            <span>EXECUTIVE VERDICT</span>
            <span>TEAM T09 · WHAT THE EXPERIMENTS ACTUALLY SHOWED</span>
          </div>
          <div className="bento-verdict">
            <SpotlightCard elevated>
              <div className="spread" style={{ marginBottom: 12 }}>
                <span className="caption mono">01 / REPRESENTATION SIGNAL</span>
                <Sparkles size={20} className="accent" />
              </div>
              <div className="stat-value accent">{linearProbe.testF1.toFixed(3)}</div>
              <h3 style={{ marginTop: 8, marginBottom: 8 }}>Measurable signal, limited linear split</h3>
              <p className="small">
                The frozen VAE encoder’s linear probe reaches 0.380 TEST macro-F1 (0.437 with an MLP probe),
                proving class structure exists without labels.
              </p>
              <button
                type="button"
                className="btn sm ghost"
                style={{ marginTop: 16 }}
                onClick={() => onNavigate('classification', 'classification')}
              >
                <span>Compare probes</span>
                <ArrowRight size={15} />
              </button>
            </SpotlightCard>

            <SpotlightCard elevated>
              <div className="spread" style={{ marginBottom: 12 }}>
                <span className="caption mono">02 / PRETRAINING VS SUPERVISED</span>
                <Gauge size={20} className="green" />
              </div>
              <div className="bento-vs">
                <div>
                  <strong className="green">{fineTuned.testF1.toFixed(3)}</strong>
                  <span className="caption" style={{ display: 'block' }}>
                    VAE fine-tuned
                  </span>
                </div>
                <span className="muted" style={{ fontWeight: 700 }}>
                  vs
                </span>
                <div>
                  <strong className="amber">{supervised.testF1.toFixed(3)}</strong>
                  <span className="caption" style={{ display: 'block' }}>
                    Supervised baseline
                  </span>
                </div>
              </div>
              <h3 style={{ marginBottom: 8 }}>100% tie · 10% supervised wins</h3>
              <p className="small">
                At 100% labels, both tie on VAL (0.725 F1) and sit within 1 SD on TEST; at 10% labels, supervised
                training leads clearly (0.449 vs 0.398 F1).
              </p>
              <button
                type="button"
                className="btn sm ghost"
                style={{ marginTop: 16 }}
                onClick={() => onNavigate('classification', 'label-efficiency')}
              >
                <span>Inspect 10% vs 100%</span>
                <ArrowRight size={15} />
              </button>
            </SpotlightCard>

            <SpotlightCard elevated>
              <div className="spread" style={{ marginBottom: 12 }}>
                <span className="caption mono">03 / PROTOCOL & REPRODUCIBILITY</span>
                <EyeOff size={20} className="accent" />
              </div>
              <div className="stat-value accent" style={{ fontSize: '1.7rem' }}>
                SHA-256 Verified
              </div>
              <h3 style={{ marginTop: 8, marginBottom: 8 }}>Strict VAL lock & full asset provenance</h3>
              <p className="small">
                Dataset fingerprint <code>5798dbf1</code>, 157 grayscale converted to RGB (0 rejected), and all 18
                final notebook figures bundled locally.
              </p>
              <button
                type="button"
                className="btn sm ghost"
                style={{ marginTop: 16 }}
                onClick={() => onNavigate('notebook', 'notebook-viewer')}
              >
                <span>Inspect full notebook</span>
                <ArrowRight size={15} />
              </button>
            </SpotlightCard>
          </div>
          <p className="caption" style={{ marginTop: 14 }}>
            Selected VAE: <strong>{selectedVae.name}</strong> ({selectedVae.latentDim}-D, 50 epochs,{' '}
            {selectedVae.params.toLocaleString('en-US')} params) · {project.selectionCriterion}
          </p>
        </div>
      </section>

      {/* SECTION 02: PIPELINE */}
      <section id="pipeline" className="section-block">
        <SectionHeader
          id="pipeline"
          number="02"
          eyebrow="End-to-End Pipeline"
          title="Nine connected stages, from raw pixels to TEST evidence."
          description="Select any stage below to inspect its exact tensor inputs, outputs, notebook provenance, and destination module."
        />

        <div className="pipeline-rail" role="tablist" aria-label="Research pipeline stages">
          {pipelineStages.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={activeStage === item.id}
              className={`pipeline-step-btn ${activeStage === item.id ? 'active' : ''}`}
              onClick={() => setActiveStage(item.id)}
            >
              <span className="mono accent">{item.index}</span>
              {idx === 0 ? (
                <Database size={20} />
              ) : idx === 4 ? (
                <BrainCircuit size={20} />
              ) : idx === 7 ? (
                <ScanSearch size={20} />
              ) : idx === 8 ? (
                <Activity size={20} />
              ) : (
                <Layers3 size={20} />
              )}
              <span>{item.short}</span>
            </button>
          ))}
        </div>

        <SpotlightCard className="stack-md" elevated>
          <div className="spread">
            <div>
              <div className="eyebrow" style={{ marginBottom: 6 }}>
                <span>STAGE {stage.index}</span>
                <span>{stage.title}</span>
              </div>
              <h3>{stage.output}</h3>
            </div>
            <EvidenceBadge kind={stage.id === 'prepare' ? 'missing' : 'actual'}>
              {stage.id === 'prepare' ? 'Builder unavailable' : 'Notebook-backed'}
            </EvidenceBadge>
          </div>

          <p>{stage.why}</p>

          <div className="grid-3">
            <div className="card" style={{ padding: 16 }}>
              <span className="field-label">Input</span>
              <strong>{stage.input}</strong>
            </div>
            <div className="card" style={{ padding: 16 }}>
              <span className="field-label">Output</span>
              <strong>{stage.output}</strong>
            </div>
            <div className="card" style={{ padding: 16 }}>
              <span className="field-label">Notebook Evidence</span>
              <strong>{stage.evidence}</strong>
            </div>
          </div>

          <div className="row-wrap">
            <button
              type="button"
              className="btn primary sm"
              onClick={() => {
                const map: Record<string, ChapterId> = {
                  dataset: 'overview',
                  preprocessing: 'labs',
                  architecture: 'model',
                  'latent-space': 'latent',
                  classification: 'classification',
                  evaluation: 'classification',
                };
                onNavigate(map[stage.target] ?? 'overview', stage.target);
              }}
            >
              <span>Open related section</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </SpotlightCard>
      </section>

      {/* SECTION 03: DATASET & 10-CLASS EXPLORER */}
      <section id="dataset" className="section-block stack-md">
        <SectionHeader
          id="dataset"
          number="03"
          eyebrow="Dataset & Splits"
          title="Ten ImageNet classes. One strictly disjoint split."
          description="The notebook operates on a prepared uint8 NHWC tensor of 13,318 samples with verified pairwise disjoint TRAIN / VAL / TEST partitions."
        />

        <div className="grid-4">
          <div className="card" style={{ padding: 18 }}>
            <span className="field-label">Prepared Array</span>
            <strong className="mono" style={{ fontSize: '1.15rem' }}>
              (13,318, 64, 64, 3)
            </strong>
            <p className="caption">uint8 · NHWC layout</p>
          </div>
          <div className="card" style={{ padding: 18 }}>
            <span className="field-label">TRAIN Split</span>
            <strong className="stat-value" style={{ fontSize: '1.65rem' }}>
              11,536
            </strong>
            <p className="caption">86.62% · model fitting</p>
          </div>
          <div className="card" style={{ padding: 18 }}>
            <span className="field-label">VAL Split</span>
            <strong className="stat-value" style={{ fontSize: '1.65rem' }}>
              1,282
            </strong>
            <p className="caption">9.63% · selection & probes</p>
          </div>
          <div className="card" style={{ padding: 18 }}>
            <span className="field-label">TEST Split</span>
            <strong className="stat-value" style={{ fontSize: '1.65rem' }}>
              500
            </strong>
            <p className="caption">3.75% · held-out (50/class)</p>
          </div>
        </div>

        <div className="class-explorer-grid">
          <div className="card class-list-panel" role="tablist" aria-label="Ten ImageNet classes">
            {classes.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selectedClass === item.id}
                className={`class-item-btn ${selectedClass === item.id ? 'active' : ''}`}
                onClick={() => setSelectedClass(item.id)}
              >
                <span className="class-dot" style={{ backgroundColor: item.color }} />
                <span className="mono caption">{item.id}</span>
                <span style={{ flex: 1 }}>{item.name}</span>
                <span className="mono caption">{item.valCount} VAL</span>
              </button>
            ))}
          </div>

          <div className="card card-elevated stack-md" key={currentClass.id}>
            <div className="spread">
              <div>
                <div className="eyebrow" style={{ marginBottom: 6 }}>
                  <span>CLASS {String(currentClass.id).padStart(2, '0')} · {currentClass.wordnetId}</span>
                </div>
                <h3>{currentClass.name}</h3>
              </div>
              <span
                className="mono"
                style={{
                  fontSize: '2.2rem',
                  fontWeight: 800,
                  color: currentClass.color,
                  lineHeight: 1,
                }}
              >
                {String(currentClass.id).padStart(2, '0')}
              </span>
            </div>

            <p>{currentClass.description}</p>

            <div className="grid-3">
              <div className="card" style={{ padding: 14 }}>
                <span className="field-label">TRAIN Count</span>
                <strong>{currentClass.trainCount}</strong>
              </div>
              <div className="card" style={{ padding: 14 }}>
                <span className="field-label">VAL Count</span>
                <strong>{currentClass.valCount}</strong>
              </div>
              <div className="card" style={{ padding: 14 }}>
                <span className="field-label">TEST Count</span>
                <strong>{currentClass.testCount}</strong>
              </div>
            </div>

            {currentClass.samples.length > 0 ? (
              <div>
                <span className="field-label">Recorded VAL sample crops</span>
                <div className="sample-thumb-grid">
                  {currentClass.samples.map((src, idx) => (
                    <figure key={src} style={{ margin: 0 }}>
                      <img
                        src={assetUrl(src)}
                        alt={`${currentClass.name} validation sample ${idx + 1}`}
                        loading="lazy"
                      />
                      <figcaption className="caption" style={{ marginTop: 4, textAlign: 'center' }}>
                        Sample {idx + 1}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            ) : (
              <div className="callout info" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <ImageIcon size={24} className="accent" />
                <div>
                  <strong>No isolated crop exported for this class.</strong>
                  <div className="caption">
                    The full 10-class validation embedding & UMAP comparison appear in Chapter 04 (Latent Space).
                  </div>
                </div>
              </div>
            )}

            {currentClass.overlap && (
              <div className="callout warning" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <GitBranch size={20} className="amber" />
                <span>{currentClass.overlap}</span>
              </div>
            )}
          </div>
        </div>

        <div className="grid-2">
          <Callout variant="success" title="Verified split integrity & builder">
            11,536 + 1,282 + 500 = 13,318 (SHA-256 <code>5798dbf1104037f4</code>). <code>src/build_subset.py</code>{' '}
            converted 157 grayscale images to RGB (13,161 RGB; 0 rejected).
          </Callout>
          <Callout variant="info" title="Fixed 10% stratified subset">
            1,154 TRAIN labels (<code>117/class</code>; <code>101</code> for pirate) locked under SHA-256{' '}
            <code>77cb489b1adf262c</code> and verified identical across seeds 0, 1, 2.
          </Callout>
        </div>

        <FigureCard
          src="/assets/final12/dataset-samples.webp"
          alt="Team T09 Preprocessed Training Images (64x64 RGB) — 5 Samples per Class"
          caption="Notebook Cell 11 (A05): Five preprocessed 64×64 RGB training samples from every assigned ImageNet class (note pirate = pirate ships, wing = aircraft wings). Click to inspect full resolution."
        />
      </section>
    </div>
  );
}
