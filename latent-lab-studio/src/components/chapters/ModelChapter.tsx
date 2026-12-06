import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Binary,
  Box,
  ChevronRight,
  Cpu,
  GitCompareArrows,
  Layers3,
  Network,
  SlidersHorizontal,
  Sparkles,
  SquareFunction,
} from 'lucide-react';
import { decoderBlocks, encoderBlocks } from '../../data/architecture';
import { codeSnippets } from '../../data/codeSnippets';
import { project, trainingConfig, vaeRuns } from '../../data/project';
import trainingCurves from '../../data/trainingCurves.json';
import { type ChapterId } from '../../data/chapters';
import { binaryCrossEntropy, gaussianKl, warmupBeta } from '../../utils/science';
import { LineChart } from '../ui/Charts';
import {
  Callout,
  CodeBlock,
  EvidenceBadge,
  FigureCard,
  MathFormula,
  RangeField,
  SectionHeader,
  Segmented,
  Tabs,
} from '../ui/primitives';

const snippet = (id: string) => codeSnippets.find((item) => item.id === id)!;

interface SamplePoint {
  target: number;
  prediction: number;
  mu: number;
  logvar: number;
}

interface EpochPoint {
  epoch: number;
  beta: number;
  train_recon_bce: number;
  train_kl: number;
  val_neg_elbo: number;
  val_mse: number;
  active_units: number;
  latent_dim: number;
}

const RUN_COLORS: Record<string, string> = {
  exp1_baseline: '#38bdf8',
  exp2_latent32: '#f472b6',
  exp3_latent256: '#a78bfa',
  'exp4_beta0.5': '#fbbf24',
  exp5_beta4: '#fb7185',
  exp6_warmup: '#34d399',
};

const histories = trainingCurves as Record<string, EpochPoint[]>;

export function ModelChapter({
  onNavigate,
}: {
  onNavigate: (chapter: ChapterId, sectionId?: string) => void;
}) {
  // Architecture state
  const [side, setSide] = useState<'encoder' | 'decoder'>('encoder');
  const [selectedBlockId, setSelectedBlockId] = useState('enc3');

  // Math lab state
  const [mathTab, setMathTab] = useState<'posterior' | 'loss'>('posterior');
  const [mu, setMu] = useState(0.6);
  const [logvar, setLogvar] = useState(-0.5);
  const [epsilon, setEpsilon] = useState(0.8);
  const [target, setTarget] = useState<0 | 1>(0);
  const [prediction, setPrediction] = useState(0.7);
  const [beta, setBeta] = useState(1);
  const [samples, setSamples] = useState<SamplePoint[]>([
    { target: 0, prediction: 0.7, mu: 0.6, logvar: -0.5 },
    { target: 1, prediction: 0.2, mu: -0.4, logvar: 0.3 },
    { target: 1, prediction: 0.9, mu: 1.2, logvar: -1.0 },
  ]);

  // Training state (multi-run overlay)
  const [selectedRuns, setSelectedRuns] = useState<string[]>([
    'exp1_baseline',
    'exp4_beta0.5',
    'exp5_beta4',
  ]);
  const [focusRun, setFocusRun] = useState('exp1_baseline');
  const [metric, setMetric] = useState<'train_recon_bce' | 'train_kl' | 'val_neg_elbo' | 'val_mse'>('train_recon_bce');
  const [epoch, setEpoch] = useState(50);
  const [warmupEnabled, setWarmupEnabled] = useState(true);

  const blocks = side === 'encoder' ? encoderBlocks : decoderBlocks;
  const block = blocks.find((b) => b.id === selectedBlockId) ?? blocks[0];

  const variance = Math.exp(logvar);
  const sigma = Math.sqrt(variance);
  const z = mu + sigma * epsilon;
  const kl = gaussianKl(mu, logvar);
  const bce = binaryCrossEntropy(target, prediction);
  const batchLoss =
    samples.reduce(
      (sum, item) => sum + binaryCrossEntropy(item.target, item.prediction) + beta * gaussianKl(item.mu, item.logvar),
      0,
    ) / samples.length;

  const activeRunList = selectedRuns.length > 0 ? selectedRuns : ['exp1_baseline'];
  const currentRun = vaeRuns.find((item) => item.name === focusRun) ?? vaeRuns[0];
  const betaSeries = useMemo(
    () =>
      Array.from({ length: 50 }, (_, idx) => ({
        x: idx + 1,
        y: warmupBeta((idx + 1) * 90, 4500, currentRun.beta, warmupEnabled),
      })),
    [currentRun.beta, warmupEnabled],
  );

  const toggleRun = (name: string) => {
    setFocusRun(name);
    setSelectedRuns((curr) => {
      if (curr.includes(name)) {
        return curr.length > 1 ? curr.filter((r) => r !== name) : curr;
      }
      return [...curr, name];
    });
  };

  return (
    <div className="chapter-sections">
      {/* SECTION 07: ARCHITECTURE */}
      <section id="architecture" className="section-block stack-md">
        <SectionHeader
          id="architecture"
          number="07"
          eyebrow="Residual Convolutional VAE"
          title="Trace every stage from 64×64 RGB to 128-D latent."
          description="The selected baseline model contains 15,287,619 parameters with 128 active latent dimensions and nearest-neighbor upsampling."
          actions={<EvidenceBadge kind="actual">Notebook Cell 4</EvidenceBadge>}
        />

        <div className="spread">
          <Segmented
            label="Architecture half"
            value={side}
            onChange={(val) => {
              setSide(val);
              setSelectedBlockId(val === 'encoder' ? 'enc3' : 'dec1');
            }}
            options={[
              { value: 'encoder', label: 'Encoder qφ(z|x)' },
              { value: 'decoder', label: 'Decoder pθ(x|z)' },
            ]}
          />
          <span className="caption">15,287,619 total parameters · 128 / 128 active units</span>
        </div>

        <div className="grid-2">
          <div className="card stack-md" style={{ gap: 10 }} role="tablist" aria-label={`${side} stages`}>
            {blocks.map((item) => {
              const active = block.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedBlockId(item.id)}
                  className="card"
                  style={{
                    padding: '14px 18px',
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    borderColor: active ? item.color : 'var(--border)',
                    background: active ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span
                      style={{
                        width: 10,
                        height: 36,
                        borderRadius: 4,
                        background: item.color,
                      }}
                    />
                    <div>
                      <strong style={{ display: 'block' }}>{item.title}</strong>
                      <span className="caption">{item.subtitle}</span>
                    </div>
                  </div>
                  <div className="row-wrap">
                    <span className="caption mono">{item.output}</span>
                    <ChevronRight size={18} />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="card card-elevated stack-md" key={block.id}>
            <div className="spread">
              <span className="evidence-badge info">{block.kind.toUpperCase()}</span>
              <span className="caption mono">{block.params.toLocaleString('en-US')} params in stage</span>
            </div>

            <div>
              <h3>{block.title}</h3>
              <p className="small">{block.subtitle}</p>
            </div>

            <div className="grid-2">
              <div className="card" style={{ padding: 14, background: 'var(--bg-elevated)' }}>
                <span className="field-label">Input Tensor</span>
                <strong className="mono">{block.input}</strong>
              </div>
              <div className="card" style={{ padding: 14, background: 'var(--bg-elevated)' }}>
                <span className="field-label">Output Tensor</span>
                <strong className="mono accent">{block.output}</strong>
              </div>
            </div>

            <div className="math-box">
              <MathFormula formula={block.math} display />
            </div>

            <p>{block.purpose}</p>

            <CodeBlock
              code={snippet(block.codeId).code}
              title={`${snippet(block.codeId).title} · Cell ${snippet(block.codeId).cell}`}
              maxHeight={220}
            />

            <div>
              <button
                type="button"
                className="btn sm ghost"
                onClick={() => onNavigate('review', 'code')}
              >
                <span>Open full Code Explorer</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>

        <div className="grid-3">
          <div className="card stack-md" style={{ gap: 8 }}>
            <Box size={22} className="accent" />
            <h4>Why 4 × 4 / stride 2?</h4>
            <p className="small">
              With padding 1, output height follows <MathFormula formula="\lfloor(H+2-4)/2\rfloor+1" />, cleanly
              halving 64 → 32 → 16 → 8 → 4.
            </p>
          </div>
          <div className="card stack-md" style={{ gap: 8 }}>
            <Network size={22} className="violet" />
            <h4>Residual Blocks</h4>
            <p className="small">
              Every scale includes two 3×3 convolutions, BatchNorm, LeakyReLU(0.2), and an identity skip connection.
            </p>
          </div>
          <div className="card stack-md" style={{ gap: 8 }}>
            <Sparkles size={22} className="green" />
            <h4>Nearest-Neighbor Upsampling</h4>
            <p className="small">
              Three NN×2 stages plus a final NN×2 with sigmoid avoid transposed-convolution checkerboard artifacts.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 08: MATH & LOSS LAB */}
      <section id="math-lab" className="section-block stack-md">
        <SectionHeader
          id="math-lab"
          number="08"
          eyebrow="Mathematics & Objective Lab"
          title="Make the ELBO objective tangible."
          description="Experiment with Gaussian reparameterization and per-image summed BCE + β·KL divergence using the exact notebook reduction."
        />

        <Tabs
          label="Math studio tabs"
          value={mathTab}
          onChange={setMathTab}
          options={[
            { value: 'posterior', label: 'Posterior & Reparameterization' },
            { value: 'loss', label: 'BCE, KL & β Batch Calculator' },
          ]}
        />

        {mathTab === 'posterior' ? (
          <div className="grid-2">
            <div className="card stack-md">
              <div className="spread">
                <h3>Diagonal Gaussian Controls</h3>
                <EvidenceBadge kind="simulation">Live math</EvidenceBadge>
              </div>
              <RangeField label="Posterior mean μ" value={mu} min={-3} max={3} step={0.1} onChange={setMu} />
              <RangeField
                label="Log-variance ℓ = log(σ²)"
                value={logvar}
                min={-4}
                max={2}
                step={0.1}
                onChange={setLogvar}
              />
              <RangeField
                label="Sampled noise ε ~ N(0, 1)"
                value={epsilon}
                min={-3}
                max={3}
                step={0.05}
                onChange={setEpsilon}
              />
              <div className="grid-3">
                <div className="card" style={{ padding: 14 }}>
                  <span className="field-label">σ² = exp(ℓ)</span>
                  <strong className="mono">{variance.toFixed(3)}</strong>
                </div>
                <div className="card" style={{ padding: 14 }}>
                  <span className="field-label">Std Dev σ</span>
                  <strong className="mono">{sigma.toFixed(3)}</strong>
                </div>
                <div className="card" style={{ padding: 14 }}>
                  <span className="field-label">KL to N(0,1)</span>
                  <strong className="mono accent">{kl.toFixed(4)}</strong>
                </div>
              </div>
              <Callout variant="simulation">
                During training, PyTorch samples <code>torch.randn_like(mu)</code> so gradients flow back through μ and ℓ.
              </Callout>
            </div>

            <div className="card card-elevated stack-md">
              <div>
                <h3>Prior vs Posterior Density</h3>
                <p className="small">Dashed blue: N(0, 1) prior · Solid violet: posterior · Green marker: sample z.</p>
              </div>
              <GaussianPlot mu={mu} variance={variance} z={z} />
              <div className="math-box">
                <MathFormula
                  formula={`z = \\mu + e^{\\ell/2}\\varepsilon = ${mu.toFixed(2)} + ${sigma.toFixed(3)} \\times ${epsilon.toFixed(2)} = ${z.toFixed(3)}`}
                  display
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid-2">
            <div className="card stack-md">
              <div className="spread">
                <h3>Single-Pixel Likelihood + KL</h3>
                <EvidenceBadge kind="simulation">Live math</EvidenceBadge>
              </div>
              <Segmented
                label="Target pixel value"
                value={target}
                onChange={(val) => setTarget(val as 0 | 1)}
                options={[
                  { value: 0, label: 'Target x = 0' },
                  { value: 1, label: 'Target x = 1' },
                ]}
              />
              <RangeField
                label="Decoder probability p"
                value={prediction}
                min={0.001}
                max={0.999}
                step={0.001}
                onChange={setPrediction}
                format={(v) => v.toFixed(3)}
              />
              <RangeField label="KL weight β" value={beta} min={0} max={4} step={0.1} onChange={setBeta} />
              <div className="math-box">
                <MathFormula
                  formula={`L_{rec} + \\beta D_{KL} = ${bce.toFixed(4)} + ${beta.toFixed(1)}\\times ${kl.toFixed(4)} = ${(bce + beta * kl).toFixed(4)}`}
                  display
                />
              </div>
            </div>

            <div className="card card-elevated stack-md">
              <div className="spread">
                <div>
                  <h3>Editable 3-Image Batch</h3>
                  <p className="small">Mean over batch mirrors <code>reduction=&quot;sum&quot; / n</code>.</p>
                </div>
                <strong className="stat-value accent" style={{ fontSize: '1.6rem' }}>
                  {batchLoss.toFixed(4)}
                </strong>
              </div>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>x</th>
                      <th>p</th>
                      <th>μ</th>
                      <th>ℓ</th>
                      <th>BCE</th>
                      <th>KL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {samples.map((row, idx) => (
                      <tr key={idx}>
                        <td>
                          <select
                            aria-label={`Target x for row ${idx + 1}`}
                            className="select"
                            style={{ minHeight: 36, padding: '4px 8px' }}
                            value={row.target}
                            onChange={(e) =>
                              setSamples(
                                samples.map((s, i) => (i === idx ? { ...s, target: Number(e.target.value) } : s)),
                              )
                            }
                          >
                            <option value={0}>0</option>
                            <option value={1}>1</option>
                          </select>
                        </td>
                        <td>
                          <input
                            aria-label={`Prediction p for row ${idx + 1}`}
                            type="number"
                            className="input-field"
                            style={{ minHeight: 36, padding: '4px 8px', width: 84 }}
                            min={0.001}
                            max={0.999}
                            step={0.05}
                            value={row.prediction}
                            onChange={(e) =>
                              setSamples(
                                samples.map((s, i) =>
                                  i === idx
                                    ? { ...s, prediction: Math.max(0.001, Math.min(0.999, Number(e.target.value))) }
                                    : s,
                                ),
                              )
                            }
                          />
                        </td>
                        <td>
                          <input
                            aria-label={`Mean mu for row ${idx + 1}`}
                            type="number"
                            className="input-field"
                            style={{ minHeight: 36, padding: '4px 8px', width: 78 }}
                            step={0.1}
                            value={row.mu}
                            onChange={(e) =>
                              setSamples(
                                samples.map((s, i) => (i === idx ? { ...s, mu: Number(e.target.value) } : s)),
                              )
                            }
                          />
                        </td>
                        <td>
                          <input
                            aria-label={`Logvar for row ${idx + 1}`}
                            type="number"
                            className="input-field"
                            style={{ minHeight: 36, padding: '4px 8px', width: 78 }}
                            min={-10}
                            max={10}
                            step={0.1}
                            value={row.logvar}
                            onChange={(e) =>
                              setSamples(
                                samples.map((s, i) =>
                                  i === idx
                                    ? { ...s, logvar: Math.max(-10, Math.min(10, Number(e.target.value))) }
                                    : s,
                                ),
                              )
                            }
                          />
                        </td>
                        <td className="mono">{binaryCrossEntropy(row.target, row.prediction).toFixed(3)}</td>
                        <td className="mono">{gaussianKl(row.mu, row.logvar).toFixed(3)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="math-box">
                <MathFormula
                  formula="L_{rec}=-\frac{1}{n}\sum_{i=1}^{n}\sum_{c,h,w}[x\log p+(1-x)\log(1-p)]"
                  display
                />
              </div>
            </div>
          </div>
        )}

        <div className="grid-2">
          <div className="card stack-md" style={{ gap: 8 }}>
            <SquareFunction size={22} className="accent" />
            <h4>Why ~7,000 −ELBO?</h4>
            <p className="small">
              BCE is summed across all 12,288 channel-pixels per image (<code>3×64×64</code>) before dividing by batch
              size—not averaged per pixel.
            </p>
          </div>
          <div className="card stack-md" style={{ gap: 8 }}>
            <GitCompareArrows size={22} className="violet" />
            <h4>Common β = 1 Selection</h4>
            <p className="small">
              Validation −ELBO always evaluates at β=1 so β=0.5, β=1, and β=4 models can be compared under one common
              selection criterion.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 09: TRAINING EXPLORER */}
      <section id="training" className="section-block stack-md">
        <SectionHeader
          id="training"
          number="09"
          eyebrow="50-Epoch Training Dynamics"
          title="Watch the loss become a representation."
          description="Explore all 300 recorded epoch checkpoints across the six runs trained on an NVIDIA Tesla T4."
        />

        <div className="grid-4">
          <div className="card" style={{ padding: 16 }}>
            <Cpu size={18} className="accent" />
            <span className="field-label" style={{ marginTop: 6 }}>Hardware</span>
            <strong>{project.hardware}</strong>
          </div>
          <div className="card" style={{ padding: 16 }}>
            <Binary size={18} className="violet" />
            <span className="field-label" style={{ marginTop: 6 }}>Batch / Seed</span>
            <strong>128 / Seed 42</strong>
          </div>
          <div className="card" style={{ padding: 16 }}>
            <SlidersHorizontal size={18} className="green" />
            <span className="field-label" style={{ marginTop: 6 }}>Optimizer</span>
            <strong>Adam · lr 5e-4</strong>
          </div>
          <div className="card" style={{ padding: 16 }}>
            <Layers3 size={18} className="amber" />
            <span className="field-label" style={{ marginTop: 6 }}>Scheduler</span>
            <strong>Cosine (ηmin 1e-5)</strong>
          </div>
        </div>

        <div className="grid-2" style={{ gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 0.75fr)' }}>
          <div className="card card-elevated stack-md">
            <div className="spread">
              <div>
                <h3>Multi-Run 50-Epoch Comparison ({activeRunList.length} active)</h3>
                <p className="caption">Toggle runs or presets on the right to compare loss trajectories side-by-side.</p>
              </div>
              <EvidenceBadge kind="actual">Actual run history</EvidenceBadge>
            </div>

            <div className="row-wrap">
              <button
                type="button"
                className="btn sm"
                onClick={() => setSelectedRuns(vaeRuns.map((r) => r.name))}
              >
                Compare All 6
              </button>
              <button
                type="button"
                className="btn sm"
                onClick={() => setSelectedRuns(['exp1_baseline', 'exp4_beta0.5', 'exp5_beta4'])}
              >
                β Sweep (0.5 / 1 / 4)
              </button>
              <button
                type="button"
                className="btn sm"
                onClick={() => setSelectedRuns(['exp1_baseline', 'exp2_latent32', 'exp3_latent256'])}
              >
                Latent z (32 / 128 / 256)
              </button>
              <button
                type="button"
                className="btn sm"
                onClick={() => setSelectedRuns(['exp1_baseline', 'exp6_warmup'])}
              >
                Baseline vs Warm-up
              </button>
            </div>

            <Segmented
              label="Training metric"
              value={metric}
              onChange={setMetric}
              options={[
                { value: 'train_recon_bce', label: 'TRAIN BCE' },
                { value: 'train_kl', label: 'TRAIN KL' },
                { value: 'val_neg_elbo', label: 'VAL −ELBO' },
                { value: 'val_mse', label: 'VAL MSE' },
              ]}
            />

            <LineChart
              series={activeRunList.map((runName) => ({
                name: vaeRuns.find((r) => r.name === runName)?.short ?? runName,
                color: RUN_COLORS[runName] ?? '#38bdf8',
                points: histories[runName].map((item) => ({ x: item.epoch, y: item[metric] })),
              }))}
              xLabel="Epoch"
              yLabel={
                metric === 'train_recon_bce'
                  ? 'TRAIN BCE / image'
                  : metric === 'train_kl'
                  ? 'TRAIN KL / image'
                  : metric === 'val_neg_elbo'
                  ? 'VAL −ELBO (β=1)'
                  : 'VAL MSE'
              }
              yZero={metric === 'val_mse'}
              yFormat={(v) => (metric === 'val_mse' ? v.toFixed(3) : v.toFixed(0))}
            />

            <RangeField label="Inspect epoch across active runs" value={epoch} min={1} max={50} onChange={setEpoch} />

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Run (Epoch {epoch})</th>
                    <th>TRAIN BCE</th>
                    <th>TRAIN KL</th>
                    <th>VAL −ELBO</th>
                    <th>VAL MSE</th>
                    <th>Active</th>
                  </tr>
                </thead>
                <tbody>
                  {activeRunList.map((runName) => {
                    const meta = vaeRuns.find((r) => r.name === runName)!;
                    const ep = histories[runName][Math.min(epoch, 50) - 1];
                    return (
                      <tr key={runName}>
                        <td>
                          <span
                            className="class-dot"
                            style={{ display: 'inline-block', marginRight: 8, backgroundColor: RUN_COLORS[runName] }}
                          />
                          <strong>{meta.short}</strong>
                        </td>
                        <td className="mono">{ep.train_recon_bce.toFixed(1)}</td>
                        <td className="mono">{ep.train_kl.toFixed(1)}</td>
                        <td className="mono accent">{ep.val_neg_elbo.toFixed(1)}</td>
                        <td className="mono">{ep.val_mse.toFixed(5)}</td>
                        <td className="mono">
                          {ep.active_units}/{ep.latent_dim}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card stack-md">
            <div>
              <h3>Six Controlled Runs</h3>
              <p className="caption">Click to toggle curves on the overlay chart.</p>
            </div>
            <div className="stack-md" style={{ gap: 8 }}>
              {vaeRuns.map((item) => {
                const active = activeRunList.includes(item.name);
                return (
                  <button
                    key={item.name}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleRun(item.name)}
                    className="card"
                    style={{
                      padding: '12px 16px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderColor: active ? RUN_COLORS[item.name] : 'var(--border)',
                      background: active ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                      textAlign: 'left',
                      opacity: active ? 1 : 0.65,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="class-dot" style={{ backgroundColor: RUN_COLORS[item.name] }} />
                      <div>
                        <strong>
                          {item.short}
                          {item.selected && (
                            <span className="evidence-badge actual" style={{ marginLeft: 8, padding: '2px 8px' }}>
                              selected
                            </span>
                          )}
                        </strong>
                        <span className="caption" style={{ display: 'block' }}>
                          z={item.latentDim} · β={item.beta}
                          {item.warmup ? ' · warm-up' : ''}
                        </span>
                      </div>
                    </div>
                    <strong className="mono">{item.valNegElbo.toFixed(1)}</strong>
                  </button>
                );
              })}
            </div>
            <Callout variant="success" title="Selected Model">
              <code>exp1_baseline</code> achieves the lowest final VAL −ELBO (7,074.67) and drives all downstream
              probes.
            </Callout>
          </div>
        </div>

        <div className="card card-elevated stack-md">
          <div className="spread">
            <div>
              <h3>Recorded VAE Diagnostic Figures (Cell 24 · B09)</h3>
              <p className="small">Official 6-run comparison, 50-epoch reconstruction/KL curves, and VAL reconstructions across all 10 classes.</p>
            </div>
            <EvidenceBadge kind="actual">Cell 24 · B09</EvidenceBadge>
          </div>
          <div className="grid-2">
            <FigureCard
              src="/assets/final12/vae-training-curves.webp"
              alt="exp1_baseline 50-epoch training and validation curves"
              caption="Cell 24: Reconstruction loss, KL divergence, and VAL −ELBO curves for selected exp1_baseline."
            />
            <FigureCard
              src="/assets/final12/vae-comparison.webp"
              alt="6-run controlled VAE comparison figure"
              caption="Cell 24: Side-by-side comparison of all six controlled VAE configurations."
            />
          </div>
          <FigureCard
            src="/assets/final12/vae-reconstructions-val.webp"
            alt="VAL reconstructions for every class"
            caption="Cell 24: Original VAL images paired with exp1_baseline decoder reconstructions across every class."
          />
        </div>

        <div className="grid-2">
          <div className="card stack-md">
            <div className="spread">
              <div>
                <h3>KL Warm-Up Schedule</h3>
                <p className="caption">First 20% of 4,500 steps (900 steps / 10 epochs).</p>
              </div>
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={warmupEnabled}
                  onChange={(event) => setWarmupEnabled(event.target.checked)}
                />
                <span>Enabled</span>
              </label>
            </div>
            <LineChart
              series={[{ name: 'Effective β', color: '#a78bfa', points: betaSeries }]}
              xLabel="Epoch"
              yLabel="β"
              height={240}
              yZero
              yFormat={(v) => v.toFixed(2)}
            />
          </div>

          <div className="card stack-md">
            <div className="spread">
              <h3>Optimization Specification</h3>
              <EvidenceBadge kind="info">Notebook Cell 5</EvidenceBadge>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <tbody>
                  <tr>
                    <td>Steps per epoch</td>
                    <td className="mono">{trainingConfig.stepsPerEpoch} (drop_last=True)</td>
                  </tr>
                  <tr>
                    <td>Total gradient steps</td>
                    <td className="mono">{trainingConfig.totalSteps.toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td>Global gradient clip</td>
                    <td className="mono">{trainingConfig.gradientClip}</td>
                  </tr>
                  <tr>
                    <td>Run train duration</td>
                    <td className="mono">{currentRun.trainTimeS.toFixed(1)} s</td>
                  </tr>
                  <tr>
                    <td>Peak GPU memory</td>
                    <td className="mono">{currentRun.peakGpuMemMb.toFixed(1)} MB</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function GaussianPlot({ mu, variance, z }: { mu: number; variance: number; z: number }) {
  const width = 680;
  const height = 260;
  const xMin = -5;
  const xMax = 5;
  const padX = 48;
  const padBottom = 38;
  const path = (mean: number, varValue: number) =>
    Array.from({ length: 141 }, (_, index) => {
      const x = xMin + (index / 140) * (xMax - xMin);
      const density = Math.exp((-0.5 * (x - mean) ** 2) / varValue) / Math.sqrt(2 * Math.PI * varValue);
      return `${index === 0 ? 'M' : 'L'}${padX + (index / 140) * (width - padX - 24)},${
        height - padBottom - density * (height - 70)
      }`;
    }).join(' ');
  const xPixel = (value: number) => padX + ((value - xMin) / (xMax - xMin)) * (width - padX - 24);

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Posterior Gaussian with mean ${mu.toFixed(2)}, variance ${variance.toFixed(2)}, sample ${z.toFixed(2)}`}
    >
      {[-4, -2, 0, 2, 4].map((tick) => (
        <g key={tick}>
          <line x1={xPixel(tick)} x2={xPixel(tick)} y1={20} y2={height - padBottom} stroke="var(--chart-grid)" />
          <text
            x={xPixel(tick)}
            y={height - 14}
            textAnchor="middle"
            fill="var(--chart-tick)"
            fontSize="13"
            fontFamily="var(--font-mono)"
          >
            {tick}
          </text>
        </g>
      ))}
      <path d={path(0, 1)} fill="none" stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="6 6" opacity="0.7" />
      <path d={path(mu, variance)} fill="none" stroke="#a78bfa" strokeWidth="3" />
      <line x1={xPixel(z)} x2={xPixel(z)} y1={24} y2={height - padBottom} stroke="#34d399" strokeWidth="2.5" />
      <circle cx={xPixel(z)} cy={height - padBottom} r="5" fill="#34d399" />
      <text
        x={Math.min(width - 75, Math.max(75, xPixel(z)))}
        y={22}
        textAnchor="middle"
        fill="#34d399"
        fontSize="14"
        fontWeight="700"
        fontFamily="var(--font-mono)"
      >
        z = {z.toFixed(2)}
      </text>
    </svg>
  );
}
