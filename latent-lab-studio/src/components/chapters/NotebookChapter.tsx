import { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Code2,
  FileText,
  Image as ImageIcon,
  Search,
  Terminal,
} from 'lucide-react';
import { assetUrl } from '../../utils/assets';
import {
  Callout,
  CodeBlock,
  EvidenceBadge,
  FigureCard,
  SectionHeader,
} from '../ui/primitives';

type PhaseKey = 'all' | 'intro' | 'phase-a' | 'phase-b' | 'phase-c' | 'phase-d';

interface NotebookImage {
  src: string;
  alt: string;
}

interface NotebookCell {
  index: number;
  cellType: 'code' | 'markdown';
  phase: Exclude<PhaseKey, 'all'>;
  title: string;
  source: string;
  textOutput: string;
  images: NotebookImage[];
}

interface NotebookExport {
  notebookName: string;
  team: string;
  totalCells: number;
  codeCells: number;
  markdownCells: number;
  totalFigures: number;
  cells: NotebookCell[];
}

const PHASE_LABELS: Record<Exclude<PhaseKey, 'all'>, string> = {
  intro: 'Intro & Predictions',
  'phase-a': 'Phase A · Dataset',
  'phase-b': 'Phase B · VAE',
  'phase-c': 'Phase C · Latent Space',
  'phase-d': 'Phase D · Classification',
};

export function NotebookChapter() {
  const [data, setData] = useState<NotebookExport | null>(null);
  const [error, setError] = useState('');
  const [phase, setPhase] = useState<PhaseKey>('all');
  const [query, setQuery] = useState('');
  const [onlyFigures, setOnlyFigures] = useState(false);
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set([10, 11, 23, 24, 28, 48, 50, 51]));

  useEffect(() => {
    let alive = true;
    fetch(assetUrl('/data/notebook-export.json'))
      .then((res) => {
        if (!res.ok) throw new Error('Unable to load notebook export.');
        return res.json();
      })
      .then((payload: NotebookExport) => {
        if (alive) setData(payload);
      })
      .catch((err) => {
        if (alive) setError(err.message);
      });
    return () => {
      alive = false;
    };
  }, []);

  const filteredCells = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    return data.cells.filter((cell) => {
      if (phase !== 'all' && cell.phase !== phase) return false;
      if (onlyFigures && cell.images.length === 0) return false;
      if (!q) return true;
      const hay = `cell ${cell.index} ${cell.title} ${cell.source} ${cell.textOutput}`.toLowerCase();
      return hay.includes(q);
    });
  }, [data, phase, onlyFigures, query]);

  const phaseCounts = useMemo(() => {
    const counts: Record<PhaseKey, number> = {
      all: data?.cells.length ?? 0,
      intro: 0,
      'phase-a': 0,
      'phase-b': 0,
      'phase-c': 0,
      'phase-d': 0,
    };
    for (const c of data?.cells ?? []) counts[c.phase] += 1;
    return counts;
  }, [data]);

  const toggleCell = (idx: number) => {
    setExpanded((curr) => {
      const next = new Set(curr);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <div className="chapter-sections">
      <section id="notebook-viewer" className="section-block stack-md">
        <SectionHeader
          id="notebook-viewer"
          number="24"
          eyebrow="Complete Executed Notebook"
          title="Every cell, output log, and figure in CI_Project_Final12_(1).ipynb."
          description="Browse all 53 cells of Team T09’s executed Google Colab notebook — filter by phase, search code or logs, and inspect any inline output or high-resolution figure."
          actions={<EvidenceBadge kind="actual">53 cells · 18 figures · 0 errors</EvidenceBadge>}
        />

        {error && <Callout variant="danger">{error}</Callout>}

        {!data && !error && (
          <div className="card" style={{ padding: 48, textAlign: 'center' }}>
            Loading all 53 notebook cells and outputs…
          </div>
        )}

        {data && (
          <>
            <div className="grid-4">
              <div className="card" style={{ padding: 16 }}>
                <span className="field-label">Total Cells</span>
                <strong className="stat-value">{data.totalCells}</strong>
                <span className="caption">Zero-based index 00–52</span>
              </div>
              <div className="card" style={{ padding: 16 }}>
                <span className="field-label">Code Cells</span>
                <strong className="stat-value accent">{data.codeCells}</strong>
                <span className="caption">Python &amp; Colab cells</span>
              </div>
              <div className="card" style={{ padding: 16 }}>
                <span className="field-label">Markdown Cells</span>
                <strong className="stat-value">{data.markdownCells}</strong>
                <span className="caption">Phase &amp; section headers</span>
              </div>
              <div className="card" style={{ padding: 16 }}>
                <span className="field-label">Embedded Figures</span>
                <strong className="stat-value green">{data.totalFigures}</strong>
                <span className="caption">Click any figure to zoom</span>
              </div>
            </div>

            <div className="card card-elevated stack-md">
              <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '1 1 280px' }}>
                  <Search size={19} className="accent" />
                  <input
                    type="search"
                    className="input-field"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search code, outputs, cell numbers, metrics, or functions…"
                    aria-label="Search notebook cells"
                  />
                </div>

                <label className="toggle-label">
                  <input
                    type="checkbox"
                    checked={onlyFigures}
                    onChange={(e) => setOnlyFigures(e.target.checked)}
                  />
                  <span>Only cells with figures ({data.cells.filter((c) => c.images.length > 0).length})</span>
                </label>

                <div className="row-wrap">
                  <button
                    type="button"
                    className="btn sm"
                    onClick={() => setExpanded(new Set(filteredCells.map((c) => c.index)))}
                  >
                    Expand visible
                  </button>
                  <button
                    type="button"
                    className="btn sm ghost"
                    onClick={() => setExpanded(new Set())}
                  >
                    Collapse all
                  </button>
                </div>
              </div>

              <div className="row-wrap" role="tablist" aria-label="Filter cells by project phase">
                {(
                  [
                    ['all', `All (${phaseCounts.all})`],
                    ['intro', `Intro (${phaseCounts.intro})`],
                    ['phase-a', `Phase A · Dataset (${phaseCounts['phase-a']})`],
                    ['phase-b', `Phase B · VAE (${phaseCounts['phase-b']})`],
                    ['phase-c', `Phase C · Latent (${phaseCounts['phase-c']})`],
                    ['phase-d', `Phase D · Classify (${phaseCounts['phase-d']})`],
                  ] as [PhaseKey, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={phase === key}
                    className={`btn sm ${phase === key ? 'primary' : ''}`}
                    onClick={() => setPhase(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="caption mono">
                Showing {filteredCells.length} of {data.totalCells} cells
              </div>
            </div>

            <div className="stack-md">
              {filteredCells.map((cell) => {
                const open = expanded.has(cell.index);
                return (
                  <article key={cell.index} className="card stack-md" style={{ padding: 0, overflow: 'hidden' }}>
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => toggleCell(cell.index)}
                      style={{
                        width: '100%',
                        border: 0,
                        background: 'transparent',
                        padding: '16px 22px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 14,
                        textAlign: 'left',
                      }}
                    >
                      <div className="row-wrap" style={{ minWidth: 0, flex: 1 }}>
                        <span className="evidence-badge info mono">
                          CELL {String(cell.index).padStart(2, '0')}
                        </span>
                        <span className="evidence-badge" style={{ gap: 6 }}>
                          {cell.cellType === 'code' ? <Code2 size={14} /> : <FileText size={14} />}
                          <span>{cell.cellType}</span>
                        </span>
                        <span className="caption mono" style={{ color: 'var(--accent)' }}>
                          {PHASE_LABELS[cell.phase]}
                        </span>
                        <strong
                          style={{
                            fontSize: '1.02rem',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            maxWidth: '52ch',
                          }}
                        >
                          {cell.title}
                        </strong>
                      </div>

                      <div className="row-wrap" style={{ flex: '0 0 auto' }}>
                        {cell.images.length > 0 && (
                          <span className="evidence-badge actual">
                            <ImageIcon size={14} />
                            <span>
                              {cell.images.length} {cell.images.length === 1 ? 'figure' : 'figures'}
                            </span>
                          </span>
                        )}
                        {cell.textOutput && (
                          <span className="evidence-badge simulation">
                            <Terminal size={14} />
                            <span>output</span>
                          </span>
                        )}
                        {open ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                      </div>
                    </button>

                    {open && (
                      <div className="stack-md" style={{ padding: '0 22px 22px' }}>
                        {cell.cellType === 'markdown' ? (
                          <div
                            className="card"
                            style={{ padding: 18, background: 'var(--bg-elevated)', whiteSpace: 'pre-wrap' }}
                          >
                            {cell.source}
                          </div>
                        ) : (
                          <CodeBlock
                            code={cell.source}
                            title={`Cell ${String(cell.index).padStart(2, '0')} · ${PHASE_LABELS[cell.phase]}`}
                            maxHeight={380}
                          />
                        )}

                        {cell.textOutput && (
                          <div className="code-block">
                            <div className="code-head">
                              <span>Execution Text Output · Cell {String(cell.index).padStart(2, '0')}</span>
                            </div>
                            <div className="code-body" style={{ maxHeight: 320 }}>
                              <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                                {cell.textOutput}
                              </pre>
                            </div>
                          </div>
                        )}

                        {cell.images.length > 0 && (
                          <div className={cell.images.length === 1 ? 'stack-md' : 'grid-2'}>
                            {cell.images.map((img) => (
                              <FigureCard
                                key={img.src}
                                src={img.src}
                                alt={img.alt}
                                caption={`Output figure from Cell ${String(cell.index).padStart(2, '0')} — ${img.alt}. Click to inspect full resolution.`}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}

              {filteredCells.length === 0 && (
                <div className="card" style={{ padding: 36, textAlign: 'center' }}>
                  No cells match the current filter.
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
