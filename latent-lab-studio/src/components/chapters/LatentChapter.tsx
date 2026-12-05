import { useEffect, useMemo, useRef, useState } from 'react';
import { Dna, GitCompareArrows, Layers3, ScanSearch, SkipBack } from 'lucide-react';
import { classes, vaeRuns } from '../../data/project';
import { assetUrl } from '../../utils/assets';
import { BarChart } from '../ui/Charts';
import {
  Callout,
  EvidenceBadge,
  FigureCard,
  MathFormula,
  PlaybackControls,
  RangeField,
  SectionHeader,
  Segmented,
  Tabs,
} from '../ui/primitives';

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
}

interface RecordedSequence {
  id: string;
  title: string;
  subtitle: string;
  frames: string[];
  values: number[];
  source: string;
}

const traversalSequences: Record<'dim36' | 'dim67', RecordedSequence> = {
  dim36: {
    id: 'dim36',
    title: 'Dimension 36',
    subtitle: 'Notebook-reported top active direction',
    frames: Array.from({ length: 7 }, (_, i) => `/assets/traversal/dim-36-${i}.webp`),
    values: [-3, -2, -1, 0, 1, 2, 3],
    source: 'Cell 43 · baseline VAE · 7 decoded frames',
  },
  dim67: {
    id: 'dim67',
    title: 'Dimension 67',
    subtitle: 'Second notebook-reported active direction',
    frames: Array.from({ length: 7 }, (_, i) => `/assets/traversal/dim-67-${i}.webp`),
    values: [-3, -2, -1, 0, 1, 2, 3],
    source: 'Cell 43 · baseline VAE · 7 decoded frames',
  },
};

const interpolationPairs: RecordedSequence[] = [
  {
    id: 'cocker-loaf',
    title: 'Cocker spaniel → French loaf',
    subtitle: 'Primary cross-class path · 11 frames',
    frames: Array.from({ length: 11 }, (_, i) => `/assets/interpolation/cocker-loaf-${i}.webp`),
    values: Array.from({ length: 11 }, (_, i) => i / 10),
    source: 'Cell 48 · recorded decoder outputs',
  },
  {
    id: 'partridge-dragonfly',
    title: 'Partridge → Dragonfly',
    subtitle: 'Cross-class path · 9 frames',
    frames: Array.from({ length: 9 }, (_, i) => `/assets/interpolation/partridge-dragonfly-${i}.webp`),
    values: Array.from({ length: 9 }, (_, i) => i / 8),
    source: 'Cell 27 · recorded decoder outputs',
  },
  {
    id: 'boathouse-pirate',
    title: 'Boathouse → Pirate',
    subtitle: 'Cross-class path · 9 frames',
    frames: Array.from({ length: 9 }, (_, i) => `/assets/interpolation/boathouse-pirate-${i}.webp`),
    values: Array.from({ length: 9 }, (_, i) => i / 8),
    source: 'Cell 27 · recorded decoder outputs',
  },
];

export function LatentChapter() {
  const [selectedRun, setSelectedRun] = useState('exp1_baseline');
  const currentRun = vaeRuns.find((item) => item.name === selectedRun)!;
  const sortedRuns = useMemo(() => [...vaeRuns].sort((a, b) => a.valNegElbo - b.valNegElbo), []);

  // Latent space binary + metadata
  const [meta, setMeta] = useState<LatentMeta | null>(null);
  const [vectors, setVectors] = useState<Float32Array | null>(null);
  const [visible, setVisible] = useState<Set<number>>(() => new Set(classes.map((c) => c.id)));
  const [selectedPoint, setSelectedPoint] = useState<LatentPoint | null>(null);
  const [error, setError] = useState('');
  const [showAll, setShowAll] = useState(true);
  const svgRef = useRef<SVGSVGElement>(null);

  // Traversal & interpolation state
  const [travSeq, setTravSeq] = useState<'dim36' | 'dim67'>('dim36');
  const [interpPair, setInterpPair] = useState('cocker-loaf');
  const [figureTab, setFigureTab] = useState<'projections' | 'overlap' | 'traversals' | 'interpolations'>('projections');

  useEffect(() => {
    let alive = true;
    Promise.all([
      fetch(assetUrl('/data/latents-meta.json')).then((res) => {
        if (!res.ok) throw new Error('Latent metadata unavailable');
        return res.json();
      }),
      fetch(assetUrl('/data/latents.bin')).then((res) => {
        if (!res.ok) throw new Error('Latent vectors unavailable');
        return res.arrayBuffer();
      }),
    ])
      .then(([data, buffer]) => {
        if (!alive) return;
        setMeta(data);
        setVectors(new Float32Array(buffer));
      })
      .catch((err) => {
        if (alive) setError(err.message);
      });
    return () => {
      alive = false;
    };
  }, []);

  const bounds = useMemo(() => {
    if (!meta) return { minX: -10, maxX: 10, minY: -10, maxY: 10 };
    return {
      minX: Math.min(...meta.points.map((p) => p.x)),
      maxX: Math.max(...meta.points.map((p) => p.x)),
      minY: Math.min(...meta.points.map((p) => p.y)),
      maxY: Math.max(...meta.points.map((p) => p.y)),
    };
  }, [meta]);

  const sx = (x: number) => 56 + ((x - bounds.minX) / (bounds.maxX - bounds.minX || 1)) * 660;
  const sy = (y: number) => 24 + ((bounds.maxY - y) / (bounds.maxY - bounds.minY || 1)) * 450;

  const topDims = useMemo(
    () => (meta ? meta.variance.map((value, index) => ({ index, value })).sort((a, b) => b.value - a.value).slice(0, 10) : []),
    [meta],
  );

  const selectedVector = useMemo(() => {
    if (!selectedPoint || !vectors) return null;
    return Array.from(vectors.slice(selectedPoint.id * 128, selectedPoint.id * 128 + 128));
  }, [selectedPoint, vectors]);

  const handleScatterClick = (event: React.MouseEvent<SVGSVGElement>) => {
    if (!meta || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * 740;
    const py = ((event.clientY - rect.top) / rect.height) * 520;
    let best: LatentPoint | null = null;
    let bestDist = Infinity;
    for (const pt of meta.points) {
      if (!visible.has(pt.label)) continue;
      const d = (sx(pt.x) - px) ** 2 + (sy(pt.y) - py) ** 2;
      if (d < bestDist) {
        bestDist = d;
        best = pt;
      }
    }
    if (best && bestDist < 1400) setSelectedPoint(best);
  };

  return (
    <div className="chapter-sections">
      {/* SECTION 10: SIX EXPERIMENTS */}
      <section id="experiments" className="section-block stack-md">
        <SectionHeader
          id="experiments"
          number="10"
          eyebrow="Six Controlled VAE Runs"
          title="One variable changed at a time."
          description="Compare latent dimensionality (32, 128, 256), KL penalty β (0.5, 1, 4), and KL warm-up across 50 epochs."
        />

        <div className="grid-3">
          {vaeRuns.map((run, idx) => {
            const inspected = selectedRun === run.name;
            const rank = sortedRuns.findIndex((r) => r.name === run.name) + 1;
            return (
              <button
                key={run.name}
                type="button"
                onClick={() => setSelectedRun(run.name)}
                className="card"
                style={{
                  textAlign: 'left',
                  borderColor: inspected ? 'var(--accent)' : run.selected ? 'var(--green)' : 'var(--border)',
                  background: inspected ? 'var(--accent-soft)' : 'var(--surface)',
                }}
              >
                <div className="spread" style={{ marginBottom: 8 }}>
                  <span className="caption mono">EXP {idx + 1}</span>
                  {run.selected ? (
                    <EvidenceBadge kind="actual">Selected</EvidenceBadge>
                  ) : (
                    <span className="caption">Rank #{rank}</span>
                  )}
                </div>
                <h3 style={{ marginBottom: 8 }}>{run.short}</h3>
                <div className="row-wrap caption mono" style={{ marginBottom: 14 }}>
                  <span>z={run.latentDim}</span>
                  <span>· β={run.beta}</span>
                  <span>· {run.warmup ? 'warm-up' : 'no warm-up'}</span>
                </div>
                <div className="stat-value" style={{ fontSize: '1.65rem' }}>
                  {run.valNegElbo.toFixed(2)}
                </div>
                <div className="caption">Final VAL −ELBO (β=1)</div>
              </button>
            );
          })}
        </div>

        <div className="grid-2">
          <div className="card card-elevated stack-md">
            <div className="spread">
              <div>
                <span className="field-label">Inspecting Run</span>
                <h3>{currentRun.name}</h3>
              </div>
              <span className="evidence-badge info">{currentRun.latentDim}-D</span>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th>This Run</th>
                    <th>Baseline</th>
                    <th>Delta</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>VAL −ELBO</td>
                    <td className="mono">{currentRun.valNegElbo.toFixed(2)}</td>
                    <td className="mono">{vaeRuns[0].valNegElbo.toFixed(2)}</td>
                    <td className="mono">{(currentRun.valNegElbo - vaeRuns[0].valNegElbo).toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td>Recon BCE</td>
                    <td className="mono">{currentRun.valReconBce.toFixed(2)}</td>
                    <td className="mono">{vaeRuns[0].valReconBce.toFixed(2)}</td>
                    <td className="mono">{(currentRun.valReconBce - vaeRuns[0].valReconBce).toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td>VAL KL</td>
                    <td className="mono">{currentRun.valKl.toFixed(2)}</td>
                    <td className="mono">{vaeRuns[0].valKl.toFixed(2)}</td>
                    <td className="mono">{(currentRun.valKl - vaeRuns[0].valKl).toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td>VAL MSE</td>
                    <td className="mono">{currentRun.valMse.toFixed(6)}</td>
                    <td className="mono">{vaeRuns[0].valMse.toFixed(6)}</td>
                    <td className="mono">{(currentRun.valMse - vaeRuns[0].valMse).toFixed(6)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card stack-md">
            <h3>Final VAL −ELBO Comparison</h3>
            <BarChart
              data={vaeRuns.map((item) => ({
                label: item.short,
                value: item.valNegElbo,
                color: item.selected ? '#34d399' : '#38bdf8',
                sublabel: `z${item.latentDim} β${item.beta}`,
              }))}
              yLabel="VAL −ELBO"
              height={320}
              yMin={6900}
              yMax={7550}
              yFormat={(v) => v.toFixed(0)}
            />
          </div>
        </div>

        <Callout variant="warning" title="Objective boundary">
          <code>exp4_beta0.5</code> achieves the lowest pixel MSE (0.009563), whereas <code>exp1_baseline</code>{' '}
          minimizes the β=1 VAL negative ELBO selection criterion.
        </Callout>
      </section>

      {/* SECTION 11: LATENT SPACE EXPLORER */}
      <section id="latent-space" className="section-block stack-md">
        <SectionHeader
          id="latent-space"
          number="11"
          eyebrow="Latent Space Explorer"
          title="1,282 validation embeddings, class overlap, and an honest caveat."
          description="Click any point in the recorded t-SNE scatter plot to inspect its 128-dimensional posterior mean μ vector from latents.bin."
          actions={<EvidenceBadge kind="actual">Cell 38 + val_mu.npy</EvidenceBadge>}
        />

        <div className="latent-grid">
          <div className="card card-elevated stack-md">
            <div className="spread">
              <div>
                <h3>Recorded VAL t-SNE Scatter</h3>
                <p className="caption">Click near any point to inspect its 128-D posterior mean.</p>
              </div>
              <label className="toggle-label">
                <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
                <span>Show all 1,282</span>
              </label>
            </div>

            {error ? (
              <Callout variant="danger">{error}</Callout>
            ) : !meta ? (
              <div style={{ padding: 48, textAlign: 'center' }}>Loading 1,282 validation coordinates…</div>
            ) : (
              <svg
                ref={svgRef}
                className="latent-svg"
                viewBox="0 0 740 520"
                onClick={handleScatterClick}
                role="img"
                aria-label="Interactive recorded t-SNE scatter plot of 1,282 validation embeddings"
              >
                {[-10, -5, 0, 5, 10].map((tick) => (
                  <g key={tick}>
                    <line x1="56" x2="716" y1={sy(tick)} y2={sy(tick)} stroke="var(--chart-grid)" />
                    <line x1={sx(tick)} x2={sx(tick)} y1="24" y2="474" stroke="var(--chart-grid)" />
                  </g>
                ))}
                {(showAll ? meta.points : meta.points.filter((pt) => pt.id % 3 === 0))
                  .filter((pt) => visible.has(pt.label))
                  .map((pt) => (
                    <circle
                      key={pt.id}
                      cx={sx(pt.x)}
                      cy={sy(pt.y)}
                      r={selectedPoint?.id === pt.id ? 7 : 3.6}
                      fill={classes[pt.label].color}
                      opacity={selectedPoint && selectedPoint.id !== pt.id ? 0.35 : 0.85}
                      stroke={selectedPoint?.id === pt.id ? '#ffffff' : 'none'}
                      strokeWidth="2"
                    />
                  ))}
                <text x="386" y="506" textAnchor="middle" fill="var(--chart-label)" fontSize="14" fontWeight="600">
                  t-SNE Dimension 1
                </text>
                <text
                  x="20"
                  y="250"
                  transform="rotate(-90 20 250)"
                  textAnchor="middle"
                  fill="var(--chart-label)"
                  fontSize="14"
                  fontWeight="600"
                >
                  t-SNE Dimension 2
                </text>
              </svg>
            )}

            <div className="row-wrap">
              {classes.map((item) => {
                const active = visible.has(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setVisible((curr) => {
                        const next = new Set(curr);
                        if (next.has(item.id)) next.delete(item.id);
                        else next.add(item.id);
                        return next;
                      })
                    }
                    className="btn sm"
                    style={{
                      opacity: active ? 1 : 0.45,
                      borderColor: active ? item.color : 'var(--border)',
                    }}
                  >
                    <span className="class-dot" style={{ backgroundColor: item.color }} />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="stack-md">
            <div className="card stack-md">
              <div className="spread">
                <div>
                  <h3>128-D Point Inspector</h3>
                  <p className="caption">Posterior mean vector μ</p>
                </div>
                <ScanSearch size={20} className="accent" />
              </div>

              {selectedPoint && selectedVector ? (
                <>
                  <div className="row-wrap">
                    <span className="class-dot" style={{ backgroundColor: classes[selectedPoint.label].color }} />
                    <strong>{selectedPoint.className}</strong>
                    <span className="caption mono">
                      row {selectedPoint.id} · label {selectedPoint.label}
                    </span>
                  </div>

                  <div className="vector-bars" aria-label="First 64 latent dimensions magnitude">
                    {selectedVector.slice(0, 64).map((val, idx) => (
                      <span
                        key={idx}
                        className="vector-bar"
                        title={`dim ${idx}: ${val.toFixed(4)}`}
                        style={{
                          height: `${Math.min(100, (Math.abs(val) / 5) * 100)}%`,
                          backgroundColor: val >= 0 ? '#38bdf8' : '#f472b6',
                        }}
                      />
                    ))}
                  </div>

                  <div className="grid-3">
                    <div className="card" style={{ padding: 12 }}>
                      <span className="field-label">||μ||₂</span>
                      <strong className="mono">
                        {Math.sqrt(selectedVector.reduce((s, v) => s + v * v, 0)).toFixed(3)}
                      </strong>
                    </div>
                    <div className="card" style={{ padding: 12 }}>
                      <span className="field-label">Min</span>
                      <strong className="mono">{Math.min(...selectedVector).toFixed(3)}</strong>
                    </div>
                    <div className="card" style={{ padding: 12 }}>
                      <span className="field-label">Max</span>
                      <strong className="mono">{Math.max(...selectedVector).toFixed(3)}</strong>
                    </div>
                  </div>
                </>
              ) : (
                <div className="callout info">
                  Click any point on the scatter plot to visualize its 128-dimensional posterior mean μ.
                </div>
              )}
            </div>

            <div className="card stack-md">
              <h3>Top Posterior-Mean Variance</h3>
              <div className="stack-md" style={{ gap: 8 }}>
                {topDims.slice(0, 6).map((item) => (
                  <div key={item.index} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="mono caption" style={{ width: 42 }}>
                      d[{item.index}]
                    </span>
                    <div style={{ flex: 1, height: 10, borderRadius: 5, background: 'var(--bg-elevated)', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${(item.value / topDims[0].value) * 100}%`,
                          height: '100%',
                          background: 'var(--accent)',
                        }}
                      />
                    </div>
                    <strong className="mono caption">{item.value.toFixed(3)}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <Callout variant="danger" title="Unresolved artifact discrepancy">
          Notebook Cell 25 reports top active dimensions <strong>[36, 67]</strong> (variances 1.656, 1.586), while the
          downloaded <code>val_mu.npy</code> reports top dimensions <strong>[63, 88]</strong> (variances 3.481, 3.446).
          Traversal frames below preserve the notebook’s original Cell 43 outputs.
        </Callout>

        <div className="grid-3">
          <div className="card stack-md" style={{ gap: 8 }}>
            <Dna size={22} className="violet" />
            <div className="stat-value">0.3393</div>
            <div className="stat-label">5-Fold Cosine k-NN Acc</div>
            <p className="small">Neighborhoods encode signal, though classes overlap heavily.</p>
          </div>
          <div className="card stack-md" style={{ gap: 8 }}>
            <Layers3 size={22} className="accent" />
            <div className="stat-value">−0.0093</div>
            <div className="stat-label">Silhouette Score</div>
            <p className="small">Near zero: unsupervised clusters are not linearly separated.</p>
          </div>
          <div className="card stack-md" style={{ gap: 8 }}>
            <GitCompareArrows size={22} className="green" />
            <div className="stat-value">57</div>
            <div className="stat-label">Cocker ↔ Sussex Errors</div>
            <p className="small">Largest mutual k-NN confusion pair; 45 for partridge ↔ cicada.</p>
          </div>
        </div>

        <div className="card card-elevated stack-md">
          <div className="spread">
            <div>
              <h3>Complete Notebook Figures Gallery</h3>
              <p className="small">All recorded Milestone 1 latent-space figures from the notebook. Click any figure to inspect full resolution.</p>
            </div>
            <EvidenceBadge kind="actual">12 latent figures</EvidenceBadge>
          </div>

          <Tabs
            label="Notebook figure categories"
            value={figureTab}
            onChange={setFigureTab}
            options={[
              { value: 'projections', label: 'Projections (6)' },
              { value: 'overlap', label: 'Class Overlap' },
              { value: 'traversals', label: 'Traversals (2)' },
              { value: 'interpolations', label: 'Interpolations (3)' },
            ]}
          />

          {figureTab === 'projections' && (
            <div className="grid-2">
              <FigureCard
                src="/assets/figures/umap-comparison.webp"
                alt="UMAP comparison between VAE and fine-tuned representations"
                caption="Cell 65: VAE vs fine-tuned UMAP fitted separately."
              />
              <FigureCard
                src="/assets/figures/tsne-val-means.webp"
                alt="t-SNE projection of validation posterior means"
                caption="Cell 35: Direct 2D t-SNE projection of 1,282 VAL posterior means."
              />
              <FigureCard
                src="/assets/figures/latent-comparative.webp"
                alt="Comparative latent space projections"
                caption="Cell 24: PCA(20) + cosine t-SNE & UMAP comparative projection view."
              />
              <FigureCard
                src="/assets/figures/latent-per-class.webp"
                alt="Per-class latent space distribution"
                caption="Cell 24: Per-class density and highlight breakdown across all 10 classes."
              />
              <FigureCard
                src="/assets/figures/umap-vae.webp"
                alt="Frozen VAE encoder UMAP"
                caption="Cell 65: Standalone UMAP projection of frozen VAE posterior means."
              />
              <FigureCard
                src="/assets/figures/umap-finetuned.webp"
                alt="Fine-tuned encoder UMAP"
                caption="Cell 65: Standalone UMAP projection after end-to-end fine-tuning."
              />
            </div>
          )}

          {figureTab === 'overlap' && (
            <div className="stack-md">
              <FigureCard
                src="/assets/figures/overlap-examples.webp"
                alt="Recorded class overlap examples in latent space"
                caption="Cell 24–25: Visual comparison of the most overlapping class pairs in cosine k-NN (Cocker ↔ Sussex spaniel: 57 mutual errors; Partridge ↔ Cicada: 45; Pirate ↔ Wing: 39)."
              />
              <Callout variant="info" title="Why these classes overlap">
                Without label supervision, the reconstruction objective groups images by global color palette, fur/foliage texture, and silhouette rather than fine-grained semantic taxonomy (e.g., two spaniel breeds or camouflaged insects on natural backgrounds).
              </Callout>
            </div>
          )}

          {figureTab === 'traversals' && (
            <div className="grid-2">
              <FigureCard
                src="/assets/figures/traversal-upgraded.webp"
                alt="Upgraded traversal along top 4 active latent dimensions"
                caption="Cell 25: Multi-dimension latent traversal (−3 to +3 SD) along top active directions."
              />
              <FigureCard
                src="/assets/figures/traversal-recorded.webp"
                alt="Recorded traversal for dimensions 36 and 67"
                caption="Cell 42: Recorded 7-step traversal of dimensions 36 and 67 on cocker spaniel."
              />
            </div>
          )}

          {figureTab === 'interpolations' && (
            <div className="grid-2">
              <FigureCard
                src="/assets/figures/interpolation-upgraded.webp"
                alt="Multi-pair latent space interpolations"
                caption="Cell 26: Linear latent interpolations across multiple class pairs."
              />
              <FigureCard
                src="/assets/figures/interpolation-recorded.webp"
                alt="Primary cocker spaniel to French loaf interpolation"
                caption="Cell 47: 11-step recorded interpolation between cocker spaniel and French loaf."
              />
              <FigureCard
                src="/assets/figures/interpolation-originals.webp"
                alt="Original endpoint validation images for interpolation"
                caption="Cell 45: Original ground-truth endpoint images before encoding and decoding."
              />
            </div>
          )}
        </div>
      </section>

      {/* SECTION 12: TRAVERSAL */}
      <SequenceSection
        id="traversal"
        number="12"
        eyebrow="Latent Traversal"
        title="Move one coordinate from −3 to +3 SD."
        description="Inspect the seven decoded frames produced by varying a single latent coordinate while holding all remaining 127 dimensions fixed."
        current={traversalSequences[travSeq]}
        options={[
          { value: 'dim36', label: 'Dimension 36' },
          { value: 'dim67', label: 'Dimension 67' },
        ]}
        onOption={(v) => setTravSeq(v as 'dim36' | 'dim67')}
        valueLabel="Std Dev (SD)"
        formula="z_i(t)=z_i+t,\quad z_{j\ne i}=z_j"
        caveat="Recorded Cell 43 decoder outputs; not regenerated from val_mu.npy due to the dimension-order discrepancy."
      />

      {/* SECTION 13: INTERPOLATION */}
      <SequenceSection
        id="interpolation"
        number="13"
        eyebrow="Latent Interpolation"
        title="Walk a linear path between two classes."
        description="Linearly interpolate between two posterior means z_A and z_B and decode intermediate frames."
        current={interpolationPairs.find((p) => p.id === interpPair)!}
        options={interpolationPairs.map((p) => ({ value: p.id, label: p.title }))}
        onOption={setInterpPair}
        valueLabel="Interpolation t"
        formula="z(t)=(1-t)z_A+t z_B"
        caveat="Visual continuity along a linear latent chord does not imply every intermediate point lies on the natural image manifold."
      />
    </div>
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

  useEffect(() => {
    setIndex(0);
    setPlaying(false);
    setDirection(1);
  }, [current.id]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setIndex((curr) => {
        const next = curr + direction;
        if (next >= current.frames.length) {
          setDirection(-1);
          return Math.max(0, current.frames.length - 2);
        }
        if (next < 0) {
          setDirection(1);
          return Math.min(current.frames.length - 1, 1);
        }
        return next;
      });
    }, 620);
    return () => window.clearInterval(timer);
  }, [playing, direction, current.frames.length]);

  const safeIndex = Math.min(index, current.frames.length - 1);
  const value = current.values[safeIndex];

  return (
    <section id={id} className="section-block stack-md">
      <SectionHeader id={id} number={number} eyebrow={eyebrow} title={title} description={description} />

      <div className="sequence-stage-grid">
        <div className="card card-elevated stack-md">
          <div className="spread">
            <div>
              <h3>{current.title}</h3>
              <p className="caption">{current.subtitle}</p>
            </div>
            <EvidenceBadge kind="actual">Recorded frames</EvidenceBadge>
          </div>

          <div className="sequence-frame-box">
            <img
              src={assetUrl(current.frames[safeIndex])}
              alt={`${current.title} frame ${safeIndex + 1} of ${current.frames.length}`}
            />
          </div>

          <div className="spread">
            <span className="mono">
              Frame {safeIndex + 1} / {current.frames.length}
            </span>
            <strong className="mono accent">
              {valueLabel}: {value.toFixed(2)}
            </strong>
          </div>

          <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
            <PlaybackControls
              playing={playing}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onReset={() => {
                setPlaying(false);
                setIndex(0);
                setDirection(1);
              }}
              onStepBack={() => {
                setPlaying(false);
                setIndex((i) => Math.max(0, i - 1));
              }}
              onStepForward={() => {
                setPlaying(false);
                setIndex((i) => Math.min(current.frames.length - 1, i + 1));
              }}
            />
            <button
              type="button"
              className="btn sm"
              onClick={() => {
                setPlaying(false);
                setDirection(-1);
                setIndex(current.frames.length - 1);
              }}
            >
              <SkipBack size={15} />
              <span>Jump to End</span>
            </button>
          </div>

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

        <div className="stack-md">
          <div className="card stack-md">
            <Segmented
              label={id === 'traversal' ? 'Latent dimension' : 'Interpolation pair'}
              value={current.id}
              options={options}
              onChange={onOption}
            />
            <div className="math-box">
              <MathFormula formula={formula} display />
            </div>
            <p className="caption">Source: {current.source}</p>
            <Callout variant="simulation">{caveat}</Callout>
          </div>

          <div className="card stack-md">
            <h4>All Recorded Frames</h4>
            <div className="filmstrip">
              {current.frames.map((frame, fIdx) => (
                <button
                  key={frame}
                  type="button"
                  className={fIdx === safeIndex ? 'active' : ''}
                  onClick={() => {
                    setPlaying(false);
                    setIndex(fIdx);
                  }}
                >
                  <img src={assetUrl(frame)} alt="" loading="lazy" />
                  <span>{current.values[fIdx].toFixed(2)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
