import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  Binary,
  Box,
  ChevronRight,
  CircleDot,
  Cpu,
  GitCompareArrows,
  Layers3,
  Network,
  SlidersHorizontal,
  Sparkles,
  SquareFunction,
} from "lucide-react";
import { codeSnippets } from "../../data/codeSnippets";
import { decoderBlocks, encoderBlocks } from "../../data/architecture";
import { project, trainingConfig, vaeRuns } from "../../data/project";
import trainingCurves from "../../data/trainingCurves.json";
import {
  binaryCrossEntropy,
  gaussianKl,
  warmupBeta,
} from "../../utils/science";
import { LineChart } from "../charts";
import {
  Callout,
  CodeBlock,
  EvidenceBadge,
  Math as MathTex,
  RangeField,
  Section,
  Segmented,
  Tabs,
} from "../ui";

const snippet = (id: string) => codeSnippets.find((item) => item.id === id)!;

export function ArchitectureSection() {
  const [side, setSide] = useState<"encoder" | "decoder">("encoder");
  const [selected, setSelected] = useState("enc3");
  const blocks = side === "encoder" ? encoderBlocks : decoderBlocks;
  const block = blocks.find((item) => item.id === selected) ?? blocks[0];
  const total = block.params;
  return (
    <Section
      id="architecture"
      number="07"
      eyebrow="Actual VAE architecture"
      title="A residual convolutional VAE."
      description="The selected model compresses each 64 × 64 RGB image into a 128-dimensional diagonal Gaussian, then reconstructs it with nearest-neighbor upsampling."
    >
      <div className="spread" style={{ marginBottom: 20 }}>
        <Segmented
          label="Architecture half"
          value={side}
          onChange={(value) => {
            setSide(value);
            setSelected(value === "encoder" ? "enc3" : "dec1");
          }}
          options={[
            { value: "encoder", label: "Encoder qφ(z|x)" },
            { value: "decoder", label: "Decoder pθ(x|z)" },
          ]}
        />
        <div className="row">
          <EvidenceBadge>Notebook Cell 4</EvidenceBadge>
          <span className="tiny muted">
            15,287,619 parameters · 128 active units
          </span>
        </div>
      </div>
      <div className="architecture-layout">
        <div
          className="architecture-flow card"
          role="tablist"
          aria-label={`${side} blocks`}
        >
          <div className="arch-flow-label">
            <span>{side === "encoder" ? "64 × 64 image" : "128-D latent"}</span>
            <ArrowDown size={14} />
            <span>{side === "encoder" ? "μ and log σ²" : "64 × 64 RGB"}</span>
          </div>
          {blocks.map((item, index) => (
            <div className="arch-step" key={item.id}>
              <button
                className={`arch-block ${selected === item.id ? "active" : ""}`}
                role="tab"
                aria-selected={selected === item.id}
                onClick={() => setSelected(item.id)}
                style={
                  {
                    "--block-color": item.color,
                    "--block-scale": 1 - index * 0.035,
                  } as React.CSSProperties
                }
              >
                <span className="arch-block-icon">
                  {item.kind === "head" ? (
                    <CircleDot size={17} />
                  ) : item.id === "z" ? (
                    <Sparkles size={17} />
                  ) : (
                    <Layers3 size={17} />
                  )}
                </span>
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.subtitle}</small>
                </span>
                <ChevronRight size={15} />
              </button>
              {index < blocks.length - 1 && (
                <div className="arch-connector">
                  <i />
                  <ArrowDown size={12} />
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="architecture-detail card" key={block.id}>
          <div className="spread">
            <span className="mini-tag" style={{ color: block.color }}>
              {block.kind.toUpperCase()}
            </span>
            <span className="tiny muted">
              {total.toLocaleString()} parameters in this stage
            </span>
          </div>
          <h3>{block.title}</h3>
          <p className="muted small">{block.subtitle}</p>
          <div className="shape-transition">
            <div>
              <span>INPUT</span>
              <strong className="mono">{block.input}</strong>
            </div>
            <ArrowRight size={19} />
            <div>
              <span>OUTPUT</span>
              <strong className="mono">{block.output}</strong>
            </div>
          </div>
          <div className="math-box">
            <MathTex formula={block.math} display />
          </div>
          <p className="muted small">{block.purpose}</p>
          <div className="code-mini-head">
            <span>Traceable implementation</span>
            <span>Cell {snippet(block.codeId).cell}</span>
          </div>
          <CodeBlock
            code={snippet(block.codeId).code}
            title={`${snippet(block.codeId).title} · Cell ${snippet(block.codeId).cell}`}
            maxHeight={230}
          />
          <a className="btn ghost small" href="#code">
            Open in code explorer
            <ArrowRight size={13} />
          </a>
        </div>
      </div>
      <div className="architecture-notes grid-3" style={{ marginTop: 20 }}>
        <div className="panel card-pad">
          <Box size={19} className="accent" />
          <h4>Why 4 × 4 / stride 2?</h4>
          <p className="tiny muted">
            The notebook uses 4×4 encoder convolutions with padding 1. Output
            size is <MathTex formula="\lfloor(H+2-K)/s\rfloor+1" />, giving
            64→32→16→8→4.
          </p>
        </div>
        <div className="panel card-pad">
          <Network size={19} className="violet" />
          <h4>Residual blocks</h4>
          <p className="tiny muted">
            Each scale has two 3×3 convolutions, BatchNorm, LeakyReLU(0.2), and
            an identity skip connection.
          </p>
        </div>
        <div className="panel card-pad">
          <Sparkles size={19} className="green" />
          <h4>Nearest-neighbor decoder</h4>
          <p className="tiny muted">
            Three NN ×2 stages plus a final NN ×2 reduce checkerboard artifacts.
            The final convolution uses a sigmoid.
          </p>
        </div>
      </div>
      <Callout variant="warning" title="Parameter audit">
        The recorded model has 15,287,619 parameters for latent dimension 128.
        The selected run is <code>exp1_baseline</code>; a 32-D or 256-D model
        changes the two posterior heads and decoder projection.
      </Callout>
    </Section>
  );
}

interface SamplePoint {
  target: number;
  prediction: number;
  mu: number;
  logvar: number;
  epsilon: number;
}

export function MathSection() {
  const [tab, setTab] = useState<"posterior" | "loss">("posterior");
  const [mu, setMu] = useState(0.6);
  const [logvar, setLogvar] = useState(-0.5);
  const [epsilon, setEpsilon] = useState(0.8);
  const [target, setTarget] = useState(0);
  const [prediction, setPrediction] = useState(0.7);
  const [beta, setBeta] = useState(1);
  const [samples, setSamples] = useState<SamplePoint[]>([
    { target: 0, prediction: 0.7, mu: 0.6, logvar: -0.5, epsilon: 0.8 },
    { target: 1, prediction: 0.2, mu: -0.4, logvar: 0.3, epsilon: -1.2 },
    { target: 1, prediction: 0.9, mu: 1.2, logvar: -1, epsilon: 0.4 },
  ]);
  const variance = Math.exp(logvar);
  const sigma = Math.sqrt(variance);
  const z = mu + sigma * epsilon;
  const kl = gaussianKl(mu, logvar);
  const bce = binaryCrossEntropy(target, prediction);
  const sampleLoss =
    samples.reduce(
      (sum, sample) =>
        sum +
        binaryCrossEntropy(sample.target, sample.prediction) +
        beta * gaussianKl(sample.mu, sample.logvar),
      0,
    ) / samples.length;
  return (
    <Section
      id="math-lab"
      number="08"
      eyebrow="Mathematics & loss lab"
      title="Make the objective tangible."
      description="Adjust posterior parameters and pixel probabilities. Every value is calculated live using the notebook’s exact per-image BCE and KL conventions."
    >
      <Tabs
        label="Mathematics lab view"
        value={tab}
        onChange={setTab}
        options={[
          { value: "posterior", label: "Posterior & reparameterization" },
          { value: "loss", label: "BCE, KL & β" },
        ]}
      />
      {tab === "posterior" ? (
        <div className="math-lab-grid">
          <div className="panel math-controls">
            <div className="panel-heading">
              <div>
                <h3>Diagonal Gaussian posterior</h3>
                <p className="muted tiny">One latent coordinate, isolated.</p>
              </div>
              <EvidenceBadge kind="simulation">Live calculation</EvidenceBadge>
            </div>
            <RangeField
              label="Mean μ"
              value={mu}
              min={-3}
              max={3}
              step={0.1}
              onChange={setMu}
            />
            <RangeField
              label="Log-variance ℓ"
              value={logvar}
              min={-4}
              max={2}
              step={0.1}
              onChange={(value) => {
                setLogvar(value);
                setEpsilon(Number(epsilon.toFixed(2)));
              }}
            />
            <RangeField
              label="Noise ε ~ N(0,1)"
              value={epsilon}
              min={-3}
              max={3}
              step={0.05}
              onChange={setEpsilon}
            />
            <div className="derived-values">
              <div>
                <span>σ² = exp(ℓ)</span>
                <strong>{variance.toFixed(3)}</strong>
              </div>
              <div>
                <span>σ</span>
                <strong>{sigma.toFixed(3)}</strong>
              </div>
              <div>
                <span>KL to N(0,1)</span>
                <strong>{kl.toFixed(4)}</strong>
              </div>
            </div>
            <Callout variant="simulation">
              The noise slider lets you choose an ε value manually. The notebook
              samples it with <code>torch.randn_like(mu)</code>.
            </Callout>
          </div>
          <div className="panel distribution-panel">
            <div className="panel-heading">
              <div>
                <h3>Posterior and sampled latent</h3>
                <p className="muted tiny">
                  Gaussian density, prior, and your selected z.
                </p>
              </div>
            </div>
            <GaussianPlot mu={mu} variance={variance} z={z} />
            <div className="math-box">
              <MathTex
                formula={`z=\\mu+e^{\\ell/2}\\epsilon=${mu.toFixed(2)}+${sigma.toFixed(3)}\\times${epsilon.toFixed(2)}=${z.toFixed(3)}`}
                display
              />
            </div>
            <div className="grid-3 compact">
              <div className="pixel-cell">
                <span>Prior</span>
                <strong>N(0, 1)</strong>
              </div>
              <div className="pixel-cell">
                <span>Posterior</span>
                <strong>
                  N({mu.toFixed(2)}, {variance.toFixed(2)})
                </strong>
              </div>
              <div className="pixel-cell">
                <span>Sample z</span>
                <strong>{z.toFixed(3)}</strong>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="math-lab-grid">
          <div className="panel math-controls">
            <div className="panel-heading">
              <div>
                <h3>Pixel likelihood & regularization</h3>
                <p className="muted tiny">
                  One scalar example plus a three-image batch.
                </p>
              </div>
              <EvidenceBadge kind="simulation">Live calculation</EvidenceBadge>
            </div>
            <Segmented
              label="Target pixel"
              value={target}
              onChange={setTarget}
              options={[
                { value: 0, label: "x = 0" },
                { value: 1, label: "x = 1" },
              ]}
            />
            <RangeField
              label="Decoder probability p"
              value={prediction}
              min={0.001}
              max={0.999}
              step={0.001}
              onChange={setPrediction}
              format={(value) => value.toFixed(3)}
            />
            <RangeField
              label="β"
              value={beta}
              min={0}
              max={4}
              step={0.1}
              onChange={setBeta}
            />
            <div className="derived-values">
              <div>
                <span>BCE for one pixel</span>
                <strong>{bce.toFixed(5)}</strong>
              </div>
              <div>
                <span>
                  KL for μ={mu.toFixed(2)}, ℓ={logvar.toFixed(2)}
                </span>
                <strong>{kl.toFixed(5)}</strong>
              </div>
            </div>
            <div className="math-box">
              <MathTex
                formula={`L_{rec}+\\beta D_{KL}=${bce.toFixed(4)}+${beta.toFixed(1)}\\times${kl.toFixed(4)}=${(bce + beta * kl).toFixed(4)}`}
                display
              />
            </div>
            <Callout>
              This tiny example illustrates the terms. In the notebook, BCE sums
              all 12,288 pixel-channel values before dividing by batch size.
            </Callout>
          </div>
          <div className="panel loss-table-panel">
            <div className="panel-heading">
              <div>
                <h3>Three-image batch</h3>
                <p className="muted tiny">
                  Mean of per-image losses; editable rows recalculate together.
                </p>
              </div>
            </div>
            <div className="loss-table">
              <div className="loss-row loss-head">
                <span>x</span>
                <span>p</span>
                <span>μ</span>
                <span>ℓ</span>
                <span>BCE</span>
                <span>KL</span>
              </div>
              {samples.map((sample, index) => (
                <div className="loss-row" key={index}>
                  <select
                    aria-label={`Target for image ${index + 1}`}
                    value={sample.target}
                    onChange={(event) =>
                      setSamples(
                        samples.map((item, i) =>
                          i === index
                            ? { ...item, target: Number(event.target.value) }
                            : item,
                        ),
                      )
                    }
                  >
                    <option value={0}>0</option>
                    <option value={1}>1</option>
                  </select>
                  <input
                    aria-label={`Prediction for image ${index + 1}`}
                    type="number"
                    min={0.001}
                    max={0.999}
                    step={0.05}
                    value={sample.prediction}
                    onChange={(event) =>
                      setSamples(
                        samples.map((item, i) =>
                          i === index
                            ? {
                                ...item,
                                prediction: Math.max(
                                  0.001,
                                  Math.min(0.999, Number(event.target.value)),
                                ),
                              }
                            : item,
                        ),
                      )
                    }
                  />
                  <input
                    aria-label={`Mean for image ${index + 1}`}
                    type="number"
                    step={0.1}
                    value={sample.mu}
                    onChange={(event) =>
                      setSamples(
                        samples.map((item, i) =>
                          i === index
                            ? { ...item, mu: Number(event.target.value) }
                            : item,
                        ),
                      )
                    }
                  />
                  <input
                    aria-label={`Log variance for image ${index + 1}`}
                    type="number"
                    min={-10}
                    max={10}
                    step={0.1}
                    value={sample.logvar}
                    onChange={(event) =>
                      setSamples(
                        samples.map((item, i) =>
                          i === index
                            ? {
                                ...item,
                                logvar: Math.max(
                                  -10,
                                  Math.min(10, Number(event.target.value)),
                                ),
                              }
                            : item,
                        ),
                      )
                    }
                  />
                  <strong>
                    {binaryCrossEntropy(
                      sample.target,
                      sample.prediction,
                    ).toFixed(3)}
                  </strong>
                  <strong>
                    {gaussianKl(sample.mu, sample.logvar).toFixed(3)}
                  </strong>
                </div>
              ))}
            </div>
            <div className="batch-total">
              <span>
                Batch mean · L<sub>rec</sub> + βKL
              </span>
              <strong>{sampleLoss.toFixed(4)}</strong>
            </div>
            <div className="formula-stack">
              <MathTex
                formula="L_{rec}=-\\frac{1}{n}\\sum_{i=1}^{n}\\sum_{c,h,w}[x\\log p+(1-x)\\log(1-p)]"
                display
              />
              <MathTex
                formula="D_{KL}=-\\frac{1}{2n}\\sum_{i=1}^{n}\\sum_{j=1}^{d}(1+\\ell_{ij}-\\mu_{ij}^2-e^{\\ell_{ij}})"
                display
              />
            </div>
          </div>
        </div>
      )}
      <div className="grid-2 bottom-gap">
        <div className="panel card-pad">
          <SquareFunction size={20} className="accent" />
          <h3 style={{ marginTop: 10 }}>Exact reduction matters</h3>
          <p className="muted small">
            PyTorch <code>binary_cross_entropy(..., reduction="sum") / n</code>{" "}
            makes both BCE and KL averages <strong>per image</strong>, not per
            scalar. The notebook's ~7,000 NELBO is therefore not comparable to a
            mean-over-pixels loss.
          </p>
        </div>
        <div className="panel card-pad">
          <GitCompareArrows size={20} className="violet" />
          <h3 style={{ marginTop: 10 }}>β = 1 for selection</h3>
          <p className="muted small">
            VAL negative ELBO always uses β=1, even for β=0.5 and β=4 training
            runs. This enables a common selection criterion, while training
            BCE/KL still reflect the run’s sampled latent.
          </p>
        </div>
      </div>
    </Section>
  );
}

function GaussianPlot({
  mu,
  variance,
  z,
}: {
  mu: number;
  variance: number;
  z: number;
}) {
  const width = 680;
  const height = 250;
  const xMin = -5;
  const xMax = 5;
  const path = (mean: number, varValue: number) =>
    Array.from({ length: 141 }, (_, index) => {
      const x = xMin + (index / 140) * (xMax - xMin);
      const density =
        Math.exp((-0.5 * (x - mean) ** 2) / varValue) /
        Math.sqrt(2 * Math.PI * varValue);
      return `${index === 0 ? "M" : "L"}${35 + (index / 140) * (width - 55)},${height - 35 - density * (height - 65)}`;
    }).join(" ");
  const xPixel = (value: number) =>
    35 + ((value - xMin) / (xMax - xMin)) * (width - 55);
  return (
    <svg
      className="gaussian-plot"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Posterior Gaussian with mean ${mu.toFixed(2)}, variance ${variance.toFixed(2)}, and sample ${z.toFixed(2)}`}
    >
      <defs>
        <linearGradient id="gauss-fill" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#a78bfa" stopOpacity=".35" />
          <stop offset="1" stopColor="#a78bfa" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[-4, -2, 0, 2, 4].map((tick) => (
        <g key={tick}>
          <line
            x1={xPixel(tick)}
            x2={xPixel(tick)}
            y1={20}
            y2={height - 35}
            stroke="rgba(148,163,184,.1)"
          />
          <text
            x={xPixel(tick)}
            y={height - 14}
            textAnchor="middle"
            fill="#64748b"
            fontSize="11"
          >
            {tick}
          </text>
        </g>
      ))}
      <path
        d={`${path(0, 1)} L${width - 20},${height - 35} L35,${height - 35} Z`}
        fill="rgba(74,168,255,.06)"
      />
      <path
        d={path(0, 1)}
        fill="none"
        stroke="#4aa8ff"
        strokeWidth="1.6"
        strokeDasharray="5 5"
        opacity=".6"
      />
      <path
        d={`${path(mu, variance)} L${width - 20},${height - 35} L35,${height - 35} Z`}
        fill="url(#gauss-fill)"
      />
      <path
        d={path(mu, variance)}
        fill="none"
        stroke="#a78bfa"
        strokeWidth="2.4"
      />
      <line
        x1={xPixel(z)}
        x2={xPixel(z)}
        y1={20}
        y2={height - 35}
        stroke="#34d399"
        strokeWidth="2"
      />
      <circle cx={xPixel(z)} cy={height - 35} r="4" fill="#34d399" />
      <text
        x={Math.min(width - 70, Math.max(60, xPixel(z)))}
        y={30}
        textAnchor="middle"
        fill="#86efac"
        fontSize="12"
        fontFamily="var(--mono)"
      >
        z={z.toFixed(2)}
      </text>
      <text x="35" y="30" fill="#64748b" fontSize="11">
        density
      </text>
    </svg>
  );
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
const histories = trainingCurves as Record<string, EpochPoint[]>;

export function TrainingSection() {
  const [run, setRun] = useState("exp1_baseline");
  const [metric, setMetric] = useState<
    "train_recon_bce" | "train_kl" | "val_neg_elbo" | "val_mse"
  >("train_recon_bce");
  const [epoch, setEpoch] = useState(50);
  const [warmupEnabled, setWarmupEnabled] = useState(true);
  const currentRun = vaeRuns.find((item) => item.name === run)!;
  const history = histories[run];
  const point = history[Math.min(epoch, 50) - 1];
  const betaSeries = useMemo(
    () =>
      Array.from({ length: 50 }, (_, index) => ({
        x: index + 1,
        y: warmupBeta((index + 1) * 90, 4500, currentRun.beta, warmupEnabled),
      })),
    [currentRun.beta, warmupEnabled],
  );
  return (
    <Section
      id="training"
      number="09"
      eyebrow="Training explorer"
      title="Watch the loss become a representation."
      description="All six runs recorded 50 epochs on a Tesla T4. Choose a run, scrub an epoch, and inspect the actual logged training and validation values."
    >
      <div className="training-config card">
        <div>
          <Cpu size={17} />
          <span>Hardware</span>
          <strong>{project.hardware}</strong>
        </div>
        <div>
          <Binary size={17} />
          <span>Batch / seed</span>
          <strong>128 / 42</strong>
        </div>
        <div>
          <SlidersHorizontal size={17} />
          <span>Optimizer</span>
          <strong>Adam · 5e-4</strong>
        </div>
        <div>
          <GitCompareArrows size={17} />
          <span>Scheduler</span>
          <strong>Cosine · ηmin 1e-5</strong>
        </div>
        <div>
          <Sparkles size={17} />
          <span>Augmentation</span>
          <strong>Horizontal flip p=.5</strong>
        </div>
      </div>
      <div className="training-layout">
        <div className="panel training-chart-panel">
          <div className="spread">
            <div>
              <h3>{run}</h3>
              <p className="muted tiny">Recorded per-epoch metrics</p>
            </div>
            <EvidenceBadge>Actual run history</EvidenceBadge>
          </div>
          <Segmented
            label="Training metric"
            value={metric}
            onChange={setMetric}
            options={[
              { value: "train_recon_bce", label: "TRAIN BCE" },
              { value: "train_kl", label: "TRAIN KL" },
              { value: "val_neg_elbo", label: "VAL −ELBO" },
              { value: "val_mse", label: "VAL MSE" },
            ]}
          />
          <LineChart
            series={[
              {
                name: run,
                color: "#18764b",
                points: history.map((item) => ({
                  x: item.epoch,
                  y: item[metric],
                })),
              },
            ]}
            xLabel="Epoch"
            yLabel={
              metric === "train_recon_bce"
                ? "TRAIN BCE / image"
                : metric === "train_kl"
                  ? "TRAIN KL / image"
                  : metric === "val_neg_elbo"
                    ? "VAL −ELBO (β=1)"
                    : "VAL MSE"
            }
            yZero={metric === "val_mse"}
            yFormat={(value) =>
              metric === "val_mse" ? value.toFixed(3) : value.toFixed(0)
            }
          />
          <RangeField
            label="Inspect epoch"
            value={epoch}
            min={1}
            max={50}
            onChange={setEpoch}
          />
          <div className="epoch-readout">
            <div>
              <span>Epoch</span>
              <strong>{epoch}</strong>
            </div>
            <div>
              <span>TRAIN BCE</span>
              <strong>{point.train_recon_bce.toFixed(1)}</strong>
            </div>
            <div>
              <span>TRAIN KL</span>
              <strong>{point.train_kl.toFixed(1)}</strong>
            </div>
            <div>
              <span>VAL −ELBO</span>
              <strong>{point.val_neg_elbo.toFixed(1)}</strong>
            </div>
            <div>
              <span>Active units</span>
              <strong>
                {point.active_units}/{point.latent_dim}
              </strong>
            </div>
          </div>
        </div>
        <div className="panel run-selector">
          <div className="panel-heading">
            <div>
              <h3>Six controlled runs</h3>
              <p className="muted tiny">
                Final VAL NELBO, β=1 selection metric.
              </p>
            </div>
          </div>
          {vaeRuns.map((item) => (
            <button
              key={item.name}
              className={`run-option ${run === item.name ? "active" : ""}`}
              onClick={() => {
                setRun(item.name);
                setEpoch(50);
              }}
            >
              <span className="radio-dot" />
              <span>
                <strong>
                  {item.short}
                  {item.selected && <em>selected</em>}
                </strong>
                <small>
                  z={item.latentDim} · β={item.beta}
                  {item.warmup ? " · warm-up" : ""}
                </small>
              </span>
              <strong className="mono">{item.valNegElbo.toFixed(1)}</strong>
            </button>
          ))}
          <Callout variant="success" title="Selected model">
            exp1_baseline has the lowest recorded final VAL negative ELBO:
            7,073.88. It is used for all downstream latent and classifier
            experiments.
          </Callout>
        </div>
      </div>
      <div className="grid-2 bottom-gap">
        <div className="panel card-pad">
          <div className="spread">
            <div>
              <h3>KL warm-up schedule</h3>
              <p className="muted tiny">
                First 20% of 4,500 steps = 900 steps = 10 epochs.
              </p>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={warmupEnabled}
                onChange={(event) => setWarmupEnabled(event.target.checked)}
              />
              <span />
              Enabled
            </label>
          </div>
          <LineChart
            series={[
              { name: "Effective β", color: "#a78bfa", points: betaSeries },
            ]}
            xLabel="Epoch"
            yLabel="β"
            height={230}
            yZero
            yFormat={(value) => value.toFixed(2)}
          />
          <div className="formula-chip">
            <MathTex formula="\\beta_t=\\beta_{target}\\min(1,t/900)" />
            <span>Target β = {currentRun.beta}</span>
          </div>
        </div>
        <div className="panel card-pad">
          <div className="panel-heading">
            <div>
              <h3>Optimization details</h3>
              <p className="muted tiny">
                Notebook Cell 5 · not inferred from standard practice.
              </p>
            </div>
            <EvidenceBadge>Implementation</EvidenceBadge>
          </div>
          <div className="config-list">
            <div>
              <span>Steps per epoch</span>
              <strong>{trainingConfig.stepsPerEpoch}</strong>
            </div>
            <div>
              <span>Total steps</span>
              <strong>{trainingConfig.totalSteps.toLocaleString()}</strong>
            </div>
            <div>
              <span>Gradient clip</span>
              <strong>{trainingConfig.gradientClip}</strong>
            </div>
            <div>
              <span>Train time</span>
              <strong>{currentRun.trainTimeS.toFixed(1)} s</strong>
            </div>
            <div>
              <span>Peak GPU memory</span>
              <strong>{currentRun.peakGpuMemMb.toFixed(1)} MB</strong>
            </div>
            <div>
              <span>Drop last batch</span>
              <strong>Yes · 11,536 / 128 = 90.125</strong>
            </div>
          </div>
          <Callout variant="simulation">
            The warm-up chart is calculated from the notebook's schedule. It is
            not a separate training run.
          </Callout>
        </div>
      </div>
    </Section>
  );
}
