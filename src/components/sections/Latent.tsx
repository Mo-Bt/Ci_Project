import { useEffect, useMemo, useRef, useState } from "react";
import {
  Dna,
  GitCompareArrows,
  Layers3,
  ScanSearch,
  SkipBack,
} from "lucide-react";
import { classes, vaeRuns } from "../../data/project";
import { BarChart } from "../charts";
import {
  Callout,
  EvidenceBadge,
  Math as MathTex,
  PlaybackControls,
  RangeField,
  Section,
  Segmented,
} from "../ui";

export function ExperimentsSection() {
  const [selected, setSelected] = useState("exp1_baseline");
  const current = vaeRuns.find((run) => run.name === selected)!;
  const sorted = [...vaeRuns].sort((a, b) => a.valNegElbo - b.valNegElbo);
  return (
    <Section
      id="experiments"
      number="10"
      eyebrow="Six-experiment dashboard"
      title="One change at a time."
      description="Latent dimension, KL weight, and warm-up were varied across six 50-epoch runs. Final VAL negative ELBO determines the downstream model."
    >
      <div className="experiment-grid">
        {vaeRuns.map((run, index) => (
          <button
            key={run.name}
            className={`experiment-card card ${run.selected ? "selected" : ""} ${selected === run.name ? "inspected" : ""}`}
            onClick={() => setSelected(run.name)}
          >
            <div className="spread">
              <span className="experiment-number mono">EXP {index + 1}</span>
              {run.selected ? (
                <EvidenceBadge>Selected</EvidenceBadge>
              ) : (
                <span className="tiny muted">
                  Rank {sorted.findIndex((item) => item.name === run.name) + 1}
                </span>
              )}
            </div>
            <h3>{run.short}</h3>
            <div className="experiment-tags">
              <span>z = {run.latentDim}</span>
              <span>β = {run.beta}</span>
              <span>{run.warmup ? "warm-up" : "no warm-up"}</span>
            </div>
            <div className="experiment-main">
              <span>Final VAL −ELBO</span>
              <strong>{run.valNegElbo.toFixed(2)}</strong>
            </div>
            <div className="experiment-sub">
              <div>
                <span>MSE</span>
                <strong>{run.valMse.toFixed(6)}</strong>
              </div>
              <div>
                <span>KL</span>
                <strong>{run.valKl.toFixed(2)}</strong>
              </div>
              <div>
                <span>Active</span>
                <strong>
                  {run.activeUnits}/{run.latentDim}
                </strong>
              </div>
            </div>
            <div className="experiment-foot">
              <span>{run.trainTimeS.toFixed(1)} s</span>
              <span>{run.peakGpuMemMb.toFixed(0)} MB</span>
              <span>{run.params.toLocaleString()} params</span>
            </div>
          </button>
        ))}
      </div>
      <div className="experiment-detail-grid">
        <div className="panel card-pad">
          <div className="spread">
            <div>
              <span className="eyebrow" style={{ marginBottom: 8 }}>
                INSPECTING
              </span>
              <h3>{current.name}</h3>
            </div>
            <span className="mini-tag">{current.latentDim}-D</span>
          </div>
          <div className="comparison-table-wrap">
            <table className="comparison-table">
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>This run</th>
                  <th>Selected baseline</th>
                  <th>Difference</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>VAL −ELBO</td>
                  <td>{current.valNegElbo.toFixed(3)}</td>
                  <td>{vaeRuns[0].valNegElbo.toFixed(3)}</td>
                  <td
                    className={
                      current.valNegElbo === vaeRuns[0].valNegElbo
                        ? "green"
                        : "orange"
                    }
                  >
                    {current.valNegElbo === vaeRuns[0].valNegElbo
                      ? "—"
                      : `${current.valNegElbo > vaeRuns[0].valNegElbo ? "+" : ""}${(current.valNegElbo - vaeRuns[0].valNegElbo).toFixed(3)}`}
                  </td>
                </tr>
                <tr>
                  <td>Reconstruction BCE</td>
                  <td>{current.valReconBce.toFixed(3)}</td>
                  <td>{vaeRuns[0].valReconBce.toFixed(3)}</td>
                  <td>
                    {(current.valReconBce - vaeRuns[0].valReconBce).toFixed(3)}
                  </td>
                </tr>
                <tr>
                  <td>KL</td>
                  <td>{current.valKl.toFixed(3)}</td>
                  <td>{vaeRuns[0].valKl.toFixed(3)}</td>
                  <td>{(current.valKl - vaeRuns[0].valKl).toFixed(3)}</td>
                </tr>
                <tr>
                  <td>MSE</td>
                  <td>{current.valMse.toFixed(6)}</td>
                  <td>{vaeRuns[0].valMse.toFixed(6)}</td>
                  <td>{(current.valMse - vaeRuns[0].valMse).toFixed(6)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Final VAL −ELBO</h3>
              <p className="muted tiny">Lower is better · β=1 evaluation</p>
            </div>
          </div>
          <BarChart
            data={vaeRuns.map((run) => ({
              label: run.short,
              value: run.valNegElbo,
              color: run.selected ? "#34d399" : "#4aa8ff",
              sublabel: `z${run.latentDim} β${run.beta}`,
            }))}
            yLabel="VAL −ELBO"
            height={300}
            yMin={6900}
            yMax={7550}
            yFormat={(value) => value.toFixed(0)}
          />
        </div>
      </div>
      <Callout variant="warning" title="Interpretation boundary">
        The smallest MSE belongs to β=0.5, but the selected model minimizes β=1
        negative ELBO. These are different objectives. The notebook’s earlier
        10-epoch table selected exp6_warmup; the later 50-epoch result set
        selects exp1_baseline. They must not be mixed.
      </Callout>
    </Section>
  );
}

interface LatentPoint {
  id: number;
  x: number;
  y: number;
  label: number;
  className: string;
}
interface LatentMeta {
  shape: number[];
  variance: number[];
  points: LatentPoint[];
  notes: string[];
  sha256: Record<string, string>;
}

export function LatentSpaceSection() {
  const [meta, setMeta] = useState<LatentMeta | null>(null);
  const [vectors, setVectors] = useState<Float32Array | null>(null);
  const [visible, setVisible] = useState<Set<number>>(
    new Set(classes.map((item) => item.id)),
  );
  const [selected, setSelected] = useState<LatentPoint | null>(null);
  const [error, setError] = useState("");
  const [showAll, setShowAll] = useState(true);
  const svgRef = useRef<SVGSVGElement>(null);
  useEffect(() => {
    let alive = true;
    Promise.all([
      fetch("/data/latents-meta.json").then((response) => {
        if (!response.ok) throw new Error("Latent metadata unavailable");
        return response.json();
      }),
      fetch("/data/latents.bin").then((response) => {
        if (!response.ok) throw new Error("Latent vectors unavailable");
        return response.arrayBuffer();
      }),
    ])
      .then(([data, buffer]) => {
        if (!alive) return;
        setMeta(data);
        setVectors(new Float32Array(buffer));
      })
      .catch((reason) => {
        if (alive) setError(reason.message);
      });
    return () => {
      alive = false;
    };
  }, []);
  const bounds = useMemo(() => {
    if (!meta) return { minX: -10, maxX: 10, minY: -10, maxY: 10 };
    return {
      minX: Math.min(...meta.points.map((point) => point.x)),
      maxX: Math.max(...meta.points.map((point) => point.x)),
      minY: Math.min(...meta.points.map((point) => point.y)),
      maxY: Math.max(...meta.points.map((point) => point.y)),
    };
  }, [meta]);
  const sx = (x: number) =>
    45 + ((x - bounds.minX) / (bounds.maxX - bounds.minX || 1)) * 650;
  const sy = (y: number) =>
    20 + ((bounds.maxY - y) / (bounds.maxY - bounds.minY || 1)) * 440;
  const topDims = useMemo(
    () =>
      meta
        ? meta.variance
            .map((value, index) => ({ index, value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 10)
        : [],
    [meta],
  );
  const vector = useMemo(() => {
    if (!selected || !vectors) return null;
    return Array.from(
      vectors.slice(selected.id * 128, selected.id * 128 + 128),
    );
  }, [selected, vectors]);
  const selectFromEvent = (event: React.MouseEvent<SVGSVGElement>) => {
    if (!meta || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * 700;
    const py = ((event.clientY - rect.top) / rect.height) * 500;
    let best: LatentPoint | null = null;
    let bestDistance = Infinity;
    for (const point of meta.points) {
      if (!visible.has(point.label)) continue;
      const distance = (sx(point.x) - px) ** 2 + (sy(point.y) - py) ** 2;
      if (distance < bestDistance) {
        bestDistance = distance;
        best = point;
      }
    }
    if (best && bestDistance < 1200) setSelected(best);
  };
  return (
    <Section
      id="latent-space"
      number="11"
      eyebrow="Latent-space explorer"
      title="Structure, overlap, and an honest caveat."
      description="Explore 1,282 recorded t-SNE coordinates. Class colors, hover selection, and real downloaded latent-mean values are synchronized locally."
    >
      <div className="latent-layout">
        <div className="panel latent-scatter-panel">
          <div className="panel-heading">
            <div>
              <h3>Recorded VAL t-SNE</h3>
              <p className="muted tiny">
                Cell 38 export · click near a point to inspect its row.
              </p>
            </div>
            <EvidenceBadge>Recorded coordinates</EvidenceBadge>
          </div>
          {error ? (
            <Callout variant="danger">{error}</Callout>
          ) : !meta ? (
            <div className="chart-loading">
              <span className="spinner" />
              Loading 1,282 coordinates…
            </div>
          ) : (
            <svg
              ref={svgRef}
              className="latent-scatter"
              viewBox="0 0 700 500"
              onClick={selectFromEvent}
              role="img"
              aria-label="Interactive recorded t-SNE scatter plot of validation latent means"
            >
              {[-10, -5, 0, 5, 10].map((tick) => (
                <g key={tick}>
                  <line
                    x1="45"
                    x2="695"
                    y1={sy(tick)}
                    y2={sy(tick)}
                    stroke="rgba(148,163,184,.08)"
                  />
                  <line
                    x1={sx(tick)}
                    x2={sx(tick)}
                    y1="20"
                    y2="460"
                    stroke="rgba(148,163,184,.08)"
                  />
                </g>
              ))}
              {(showAll
                ? meta.points
                : meta.points.filter((point) => point.id % 3 === 0)
              )
                .filter((point) => visible.has(point.label))
                .map((point) => (
                  <circle
                    key={point.id}
                    cx={sx(point.x)}
                    cy={sy(point.y)}
                    r={selected?.id === point.id ? 6 : 3.1}
                    fill={classes[point.label].color}
                    opacity={selected && selected.id !== point.id ? 0.38 : 0.78}
                    stroke={selected?.id === point.id ? "white" : "none"}
                    strokeWidth="1.5"
                  />
                ))}
              <text
                x="370"
                y="492"
                textAnchor="middle"
                fill="#64748b"
                fontSize="11"
              >
                t-SNE 1
              </text>
              <text
                x="15"
                y="240"
                transform="rotate(-90 15 240)"
                textAnchor="middle"
                fill="#64748b"
                fontSize="11"
              >
                t-SNE 2
              </text>
            </svg>
          )}
          <div className="class-toggles">
            {classes.map((item) => (
              <button
                key={item.id}
                className={visible.has(item.id) ? "active" : ""}
                aria-pressed={visible.has(item.id)}
                onClick={() =>
                  setVisible((current) => {
                    const next = new Set(current);
                    if (next.has(item.id)) next.delete(item.id);
                    else next.add(item.id);
                    return next;
                  })
                }
              >
                <i style={{ background: item.color }} />
                {item.name}
              </button>
            ))}
          </div>
          <div className="spread">
            <label className="check">
              <input
                type="checkbox"
                checked={showAll}
                onChange={(event) => setShowAll(event.target.checked)}
              />
              Render all points
            </label>
            <span className="tiny muted">
              2D distances are not a quantitative cluster metric.
            </span>
          </div>
        </div>
        <div className="latent-inspector">
          <div className="panel card-pad">
            <div className="panel-heading">
              <div>
                <h3>Point inspector</h3>
                <p className="muted tiny">
                  Downloaded μ export joined by row order.
                </p>
              </div>
              <ScanSearch size={17} />
            </div>
            {selected && vector ? (
              <>
                <div className="selected-point-head">
                  <span
                    className="class-color"
                    style={{ background: classes[selected.label].color }}
                  />
                  <div>
                    <strong>{selected.className}</strong>
                    <span className="mono tiny muted">
                      row {selected.id} · label {selected.label}
                    </span>
                  </div>
                </div>
                <div className="vector-grid">
                  {vector.map((value, index) => (
                    <i
                      key={index}
                      title={`dimension ${index}: ${value.toFixed(4)}`}
                      style={{
                        height: `${Math.min(100, (Math.abs(value) / 6) * 100)}%`,
                        background: value >= 0 ? "#4aa8ff" : "#f472b6",
                        opacity: 0.35 + Math.min(0.65, Math.abs(value) / 6),
                      }}
                    />
                  ))}
                </div>
                <div className="tiny muted center">
                  128 real posterior-mean values · signed magnitude
                </div>
                <div className="vector-stats">
                  <div>
                    <span>||μ||₂</span>
                    <strong>
                      {Math.sqrt(
                        vector.reduce((sum, value) => sum + value * value, 0),
                      ).toFixed(3)}
                    </strong>
                  </div>
                  <div>
                    <span>min</span>
                    <strong>{Math.min(...vector).toFixed(3)}</strong>
                  </div>
                  <div>
                    <span>max</span>
                    <strong>{Math.max(...vector).toFixed(3)}</strong>
                  </div>
                </div>
              </>
            ) : (
              <div className="inspector-placeholder">
                <ScanSearch size={26} />
                <p className="muted small">
                  Select a point in the scatter plot to inspect its downloaded
                  latent vector.
                </p>
              </div>
            )}
            <Callout variant="warning" title="Join limitation">
              The coordinate CSV and μ matrix contain 1,282 rows, but no
              independent row-key/checkpoint manifest verifies their alignment.
              The join is explicitly by export row order.
            </Callout>
          </div>
          <div className="panel card-pad">
            <div className="panel-heading">
              <div>
                <h3>Posterior-mean variance</h3>
                <p className="muted tiny">
                  Computed from downloaded μ · top dimensions
                </p>
              </div>
            </div>
            <div className="variance-bars">
              {topDims.map((item) => (
                <div key={item.index}>
                  <span className="mono">{item.index}</span>
                  <i>
                    <b
                      style={{
                        width: `${(item.value / topDims[0].value) * 100}%`,
                      }}
                    />
                  </i>
                  <strong className="mono">{item.value.toFixed(3)}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Callout variant="danger" title="Unresolved artifact discrepancy">
        Notebook Cell 25 reports top active dimensions <strong>[36, 67]</strong>{" "}
        with variances <strong>1.65646, 1.58572</strong>. The downloaded{" "}
        <code>val_mu.npy</code> and <code>mu_var.npy</code> agree with each
        other on top dimensions <strong>[63, 88]</strong> with variances{" "}
        <strong>3.48088, 3.44627</strong>. No checkpoint hash links these
        exports to the recorded traversal run. Traversal frames therefore remain
        the notebook's dims 36/67 and are not regenerated from this browser
        vector file.
      </Callout>
      <div className="grid-3 bottom-gap">
        <div className="panel card-pad">
          <Dna size={20} className="violet" />
          <div className="stat-value" style={{ marginTop: 10 }}>
            0.3393 <span className="tiny muted">± .0091</span>
          </div>
          <div className="stat-label">5-fold cosine k-NN accuracy</div>
          <p className="tiny muted">
            Semantic signal exists, but neighborhoods overlap substantially.
          </p>
        </div>
        <div className="panel card-pad">
          <Layers3 size={20} className="accent" />
          <div className="stat-value" style={{ marginTop: 10 }}>
            −0.0093
          </div>
          <div className="stat-label">Silhouette score</div>
          <p className="tiny muted">
            Near zero: a 2D embedding alone does not imply clean clusters.
          </p>
        </div>
        <div className="panel card-pad">
          <GitCompareArrows size={20} className="green" />
          <div className="stat-value" style={{ marginTop: 10 }}>
            57
          </div>
          <div className="stat-label">Cocker ↔ Sussex k-NN errors</div>
          <p className="tiny muted">
            Largest recorded mutual overlap; 45 for partridge ↔ cicada.
          </p>
        </div>
      </div>
      <figure className="figure dark-figure">
        <img
          src="/assets/figures/umap-comparison.webp"
          alt="Recorded UMAP comparison of VAE and fine-tuned representations"
          loading="lazy"
        />
        <figcaption>
          Recorded notebook Cell 65 output. VAE and fine-tuned UMAPs are fitted
          separately; apparent tightening is qualitative, not a measured
          UMAP-quality gain.
        </figcaption>
      </figure>
    </Section>
  );
}

interface RecordedSequence {
  id: string;
  title: string;
  subtitle: string;
  frames: string[];
  values: number[];
  source: string;
}

const traversalSequence: RecordedSequence = {
  id: "dim36",
  title: "Dimension 36",
  subtitle: "Notebook-reported top active direction",
  frames: Array.from(
    { length: 7 },
    (_, index) => `/assets/traversal/dim-36-${index}.webp`,
  ),
  values: [-3, -2, -1, 0, 1, 2, 3],
  source: "Cell 43 · baseline VAE · seven decoded frames",
};
const traversalSequence67: RecordedSequence = {
  id: "dim67",
  title: "Dimension 67",
  subtitle: "Second notebook-reported active direction",
  frames: Array.from(
    { length: 7 },
    (_, index) => `/assets/traversal/dim-67-${index}.webp`,
  ),
  values: [-3, -2, -1, 0, 1, 2, 3],
  source: "Cell 43 · baseline VAE · seven decoded frames",
};
const interpolationPairs: RecordedSequence[] = [
  {
    id: "cocker-loaf",
    title: "Cocker spaniel → French loaf",
    subtitle: "Primary cross-class sequence · 11 recorded frames",
    frames: Array.from(
      { length: 11 },
      (_, index) => `/assets/interpolation/cocker-loaf-${index}.webp`,
    ),
    values: Array.from({ length: 11 }, (_, index) => index / 10),
    source: "Cell 48 · recorded decoder outputs",
  },
  {
    id: "partridge-dragonfly",
    title: "Partridge → Dragonfly",
    subtitle: "Additional cross-class sequence · 9 recorded frames",
    frames: Array.from(
      { length: 9 },
      (_, index) => `/assets/interpolation/partridge-dragonfly-${index}.webp`,
    ),
    values: Array.from({ length: 9 }, (_, index) => index / 8),
    source: "Cell 27 · recorded decoder outputs",
  },
  {
    id: "boathouse-pirate",
    title: "Boathouse → Pirate",
    subtitle: "Additional cross-class sequence · 9 recorded frames",
    frames: Array.from(
      { length: 9 },
      (_, index) => `/assets/interpolation/boathouse-pirate-${index}.webp`,
    ),
    values: Array.from({ length: 9 }, (_, index) => index / 8),
    source: "Cell 27 · recorded decoder outputs",
  },
];

export function TraversalSection() {
  const [sequence, setSequence] = useState<"dim36" | "dim67">("dim36");
  const current =
    sequence === "dim36" ? traversalSequence : traversalSequence67;
  return (
    <SequenceSection
      id="traversal"
      number="12"
      eyebrow="Latent traversal"
      title="Move one coordinate. Hold the rest still."
      description="The notebook decoded a fixed latent vector while varying dims 36 and 67 from −3 to +3 standard deviations. Play, reverse, or scrub the actual frames."
      current={current}
      options={[
        { value: "dim36", label: "Dimension 36" },
        { value: "dim67", label: "Dimension 67" },
      ]}
      onOption={(value) => setSequence(value as "dim36" | "dim67")}
      valueLabel="Latent value (SD)"
      formula="z_i(t)=z_i+t,\quad z_{j\ne i}=z_j"
      caveat="These are recorded notebook frames, not live decoder outputs. The browser's downloaded μ export has an unresolved dimension-order discrepancy, so it is deliberately not used to regenerate them."
    />
  );
}

export function InterpolationSection() {
  const [pair, setPair] = useState("cocker-loaf");
  const current = interpolationPairs.find((item) => item.id === pair)!;
  return (
    <SequenceSection
      id="interpolation"
      number="13"
      eyebrow="Latent interpolation"
      title="Travel between two learned representations."
      description="The notebook linearly interpolated posterior means between different classes and decoded the path. Select a pair and inspect every recorded frame."
      current={current}
      options={interpolationPairs.map((item) => ({
        value: item.id,
        label: item.title,
      }))}
      onOption={setPair}
      valueLabel="Interpolation t"
      formula="z(t)=(1-t)z_A+t z_B"
      caveat="A smooth image path does not prove linear class semantics. The notebook supplies decoded frames; it does not quantify whether every intermediate latent remains on the data manifold."
    />
  );
}

function SequenceSection({
  id,
  number,
  eyebrow,
  title,
  description,
  current,
  options,
  onOption,
  valueLabel,
  formula,
  caveat,
}: {
  id: string;
  number: string;
  eyebrow: string;
  title: string;
  description: string;
  current: RecordedSequence;
  options: { value: string; label: string }[];
  onOption: (value: string) => void;
  valueLabel: string;
  formula: string;
  caveat: string;
}) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [showStrip, setShowStrip] = useState(true);
  useEffect(() => {
    setIndex(0);
    setPlaying(false);
    setDirection(1);
  }, [current.id]);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setIndex((value) => {
        let next = value + direction;
        if (next >= current.frames.length) {
          next = current.frames.length - 2;
          setDirection(-1);
        }
        if (next < 0) {
          next = 1;
          setDirection(1);
        }
        return next;
      });
    }, 620);
    return () => window.clearInterval(timer);
  }, [playing, direction, current.frames.length]);
  const step = (amount: number) => {
    setPlaying(false);
    setIndex((value) =>
      Math.max(0, Math.min(current.frames.length - 1, value + amount)),
    );
  };
  const safeIndex = Math.min(index, current.frames.length - 1);
  const value = current.values[safeIndex];
  return (
    <Section
      id={id}
      number={number}
      eyebrow={eyebrow}
      title={title}
      description={description}
    >
      <div className="sequence-layout">
        <div className="panel sequence-stage">
          <div className="spread">
            <div>
              <h3>{current.title}</h3>
              <p className="muted tiny">{current.subtitle}</p>
            </div>
            <EvidenceBadge>Recorded output</EvidenceBadge>
          </div>
          <div className="sequence-image-wrap">
            <img
              key={`${current.id}-${index}`}
              src={current.frames[safeIndex]}
              alt={`${current.title}, frame ${safeIndex + 1} of ${current.frames.length}`}
              className="sequence-image"
            />
            <div className="sequence-overlay">
              <span>
                {String(safeIndex + 1).padStart(2, "0")} /{" "}
                {current.frames.length}
              </span>
              <strong>
                {valueLabel}: {value.toFixed(2)}
              </strong>
            </div>
          </div>
          <div className="sequence-controls">
            <PlaybackControls
              playing={playing}
              reverse={direction === -1}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onReset={() => {
                setPlaying(false);
                setIndex(0);
                setDirection(1);
              }}
              onStepBack={() => step(-1)}
              onStepForward={() => step(1)}
            />
            <button
              className="btn ghost small"
              onClick={() => {
                setPlaying(false);
                setDirection(-1);
                setIndex(current.frames.length - 1);
              }}
            >
              <SkipBack size={14} />
              Start reverse
            </button>
            <RangeField
              label={valueLabel}
              value={safeIndex}
              min={0}
              max={current.frames.length - 1}
              onChange={(next) => {
                setPlaying(false);
                setIndex(next);
              }}
              format={() => value.toFixed(2)}
            />
          </div>
        </div>
        <div className="sequence-sidebar">
          <div className="panel card-pad">
            <Segmented
              label={
                id === "traversal" ? "Latent dimension" : "Interpolation pair"
              }
              value={current.id}
              options={options}
              onChange={onOption}
            />
            <div className="math-box">
              <MathTex formula={formula} display />
            </div>
            <div className="config-list">
              <div>
                <span>Sequence</span>
                <strong>{current.frames.length} frames</strong>
              </div>
              <div>
                <span>Source</span>
                <strong>{current.source}</strong>
              </div>
              <div>
                <span>Playback</span>
                <strong>620 ms / frame</strong>
              </div>
              <div>
                <span>Direction</span>
                <strong>{direction === 1 ? "Forward" : "Reverse"}</strong>
              </div>
            </div>
            <Callout variant="simulation">{caveat}</Callout>
          </div>
          <div className="panel card-pad">
            <div className="spread">
              <h4>All recorded frames</h4>
              <label className="check">
                <input
                  type="checkbox"
                  checked={showStrip}
                  onChange={(event) => setShowStrip(event.target.checked)}
                />
                Show
              </label>
            </div>
            {showStrip && (
              <div className="filmstrip">
                {current.frames.map((frame, frameIndex) => (
                  <button
                    key={frame}
                    className={frameIndex === safeIndex ? "active" : ""}
                    onClick={() => {
                      setPlaying(false);
                      setIndex(frameIndex);
                    }}
                    aria-label={`Go to frame ${frameIndex + 1}`}
                  >
                    <img src={frame} alt="" loading="lazy" />
                    <span className="mono">
                      {current.values[frameIndex].toFixed(2)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}
