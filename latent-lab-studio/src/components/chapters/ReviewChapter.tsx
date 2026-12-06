import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  CircleDashed,
  Copy,
  Download,
  Info,
  Link2,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { codeSnippets } from '../../data/codeSnippets';
import { glossary, requirements, type EvidenceStatus } from '../../data/project';
import {
  defenseQuestions,
  getOfficialMilestoneTables,
  tableToCsv,
  tableToLatex,
} from '../../data/milestoneTables';
import { SECTION_TO_CHAPTER, type ChapterId } from '../../data/chapters';
import {
  Callout,
  CodeBlock,
  EvidenceBadge,
  MathFormula,
  SectionHeader,
  Segmented,
  Tabs,
} from '../ui/primitives';

export function ReviewChapter({
  onNavigate,
}: {
  onNavigate: (chapter: ChapterId, sectionId?: string) => void;
}) {
  const tables = useMemo(() => getOfficialMilestoneTables(), []);
  const [activeTableId, setActiveTableId] = useState<'t1_1' | 't1_2' | 't1_3' | 't1_4'>('t1_2');
  const [copiedLatex, setCopiedLatex] = useState(false);
  const [openDefenseId, setOpenDefenseId] = useState<string>('q-likelihood');

  const [statusFilter, setStatusFilter] = useState<'all' | EvidenceStatus>('all');
  const [codeGroup, setCodeGroup] = useState('All');
  const [codeQuery, setCodeQuery] = useState('');
  const [expandedCode, setExpandedCode] = useState<Set<string>>(() => new Set(['loss']));
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [activeTermIdx, setActiveTermIdx] = useState(0);

  const activeTable = tables.find((t) => t.id === activeTableId) ?? tables[0];

  const handleCopyLatex = () => {
    const tex = tableToLatex(activeTable.caption, activeTable.latexLabel, activeTable.headers, activeTable.rows);
    navigator.clipboard?.writeText(tex);
    setCopiedLatex(true);
    window.setTimeout(() => setCopiedLatex(false), 1800);
  };

  const handleDownloadCsv = () => {
    const csv = tableToCsv(activeTable.headers, activeTable.rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeTable.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const reqCounts = useMemo(
    () =>
      requirements.reduce<Record<string, number>>((acc, item) => {
        acc[item.status] = (acc[item.status] ?? 0) + 1;
        return acc;
      }, {}),
    [],
  );

  const filteredReqs = requirements.filter((item) => statusFilter === 'all' || item.status === statusFilter);

  const codeGroups = useMemo(() => ['All', ...Array.from(new Set(codeSnippets.map((s) => s.group)))], []);
  const filteredCode = useMemo(
    () =>
      codeSnippets.filter(
        (s) =>
          (codeGroup === 'All' || s.group === codeGroup) &&
          `${s.title} ${s.purpose} ${s.code} cell ${s.cell}`.toLowerCase().includes(codeQuery.toLowerCase()),
      ),
    [codeGroup, codeQuery],
  );

  const filteredGlossary = useMemo(
    () =>
      glossary.filter((g) =>
        `${g.term} ${g.simple} ${g.technical} ${g.project}`.toLowerCase().includes(glossaryQuery.toLowerCase()),
      ),
    [glossaryQuery],
  );
  const currentTerm = filteredGlossary[activeTermIdx] ?? filteredGlossary[0];

  return (
    <div className="chapter-sections">
      {/* SECTION 19: OFFICIAL MILESTONE 1 TABLES */}
      <section id="milestone-tables" className="section-block stack-md">
        <SectionHeader
          id="milestone-tables"
          number="19"
          eyebrow="CSE473 Report Ready"
          title="Official Milestone 1 Tables (1.1 – 1.4)."
          description="Inspect the four required tables from Table 2 of the project brief, copy report-ready LaTeX, or download verified CSV files."
          actions={<EvidenceBadge kind="actual">PDF Page 4 · Table 2</EvidenceBadge>}
        />

        <Tabs
          label="Official Milestone 1 Tables"
          value={activeTableId}
          onChange={setActiveTableId}
          options={tables.map((t) => ({ value: t.id, label: t.title }))}
        />

        <div className="card card-elevated stack-md">
          <div className="spread">
            <div>
              <h3>{activeTable.title}</h3>
              <p className="small">{activeTable.subtitle}</p>
            </div>
            <div className="row-wrap">
              <button type="button" className="btn sm" onClick={handleCopyLatex}>
                {copiedLatex ? <Check size={16} className="green" /> : <Copy size={16} />}
                <span>{copiedLatex ? 'Copied LaTeX!' : 'Copy LaTeX'}</span>
              </button>
              <button type="button" className="btn sm primary" onClick={handleDownloadCsv}>
                <Download size={16} />
                <span>Download CSV</span>
              </button>
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  {activeTable.headers.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {activeTable.rows.map((row, idx) => (
                  <tr key={idx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className={cIdx > 0 ? 'mono' : ''}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION 20: ORAL DEFENSE & SUBMISSION READINESS */}
      <section id="defense-brief" className="section-block stack-md">
        <SectionHeader
          id="defense-brief"
          number="20"
          eyebrow="Oral Defense & Governance"
          title="Oral defense briefs, submission checklist & AI disclosure."
          description="Concise, evidence-backed answers to every theoretical and methodological question in the Milestone 1 assessment rubric."
        />

        <div className="stack-md">
          {defenseQuestions.map((dq) => {
            const isOpen = openDefenseId === dq.id;
            return (
              <div key={dq.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenDefenseId(isOpen ? '' : dq.id)}
                  style={{
                    width: '100%',
                    border: 0,
                    background: 'transparent',
                    padding: '18px 24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 14,
                    textAlign: 'left',
                  }}
                >
                  <div>
                    <span className="caption mono" style={{ color: 'var(--accent)', display: 'block', marginBottom: 4 }}>
                      {dq.rubricRef}
                    </span>
                    <strong style={{ fontSize: '1.1rem' }}>{dq.question}</strong>
                  </div>
                  {isOpen ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                </button>
                {isOpen && (
                  <div className="stack-md" style={{ padding: '0 24px 22px' }}>
                    <p>{dq.answer}</p>
                    <div className="callout info">
                      <strong>Notebook Reference:</strong> {dq.evidence}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="grid-2">
          <div className="card stack-md">
            <div className="row-wrap">
              <ShieldCheck size={22} className="green" />
              <h3>Milestone 1 Submission Readiness</h3>
            </div>
            <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 10, color: 'var(--text-secondary)' }}>
              <li>Keep official graded Team T09 GitHub repo <strong>private</strong> with all 5 members + teaching team added, PR merge-commit only, tagged <code>m1-final</code>.</li>
              <li>Remove the Drive-only <code>rm -rf .git</code> cell before running on the team repo; commit <code>results/predictions.md</code> and <code>results/checkpoints.csv</code>.</li>
              <li>All 5 required PDF Page 4 figures (dataset samples, VAE curves, VAL reconstructions, latent projections/traversals/interpolations, TEST confusion matrix) are now verified in <code>CI_Project_Final12_(1).ipynb</code>.</li>
              <li>Include the generated Git Contribution Table &amp; weekly commits chart in <code>report/</code>.</li>
            </ul>
          </div>

          <div className="card card-elevated stack-md">
            <div className="row-wrap">
              <Info size={22} className="accent" />
              <h3>AI-Tool Disclosure (PDF Page 8)</h3>
            </div>
            <p className="small">
              In compliance with CSE473 academic integrity rules, disclose all tools used in your Milestone 1 report:
            </p>
            <div className="callout simulation">
              <strong>Recommended Report Statement:</strong> PyTorch VAE, training loops, latent evaluations, and classifier
              benchmarks were executed by Team T09 on Google Colab (Tesla T4) in <code>CI_Project_Final12_(1).ipynb</code>.
              AI coding assistance (Antigravity / Gemini) was used to build the interactive visualization studio (
              <code>latent-lab-studio/</code>) and notebook review tooling; all metrics, splits, and figures are strictly
              derived from the executed notebook outputs.
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 21: REQUIREMENTS AUDIT */}
      <section id="coverage" className="section-block stack-md">
        <SectionHeader
          id="coverage"
          number="21"
          eyebrow="Requirements Audit"
          title="What is proven — and what is missing."
          description="All 18 Milestone 1 requirements mapped transparently to notebook evidence, outputs, and missing repository artifacts."
        />

        <div className="grid-4">
          {(['implemented', 'partial', 'unverifiable', 'missing'] as EvidenceStatus[]).map((status) => (
            <button
              key={status}
              type="button"
              className="card"
              onClick={() => setStatusFilter(statusFilter === status ? 'all' : status)}
              style={{
                textAlign: 'left',
                borderColor: statusFilter === status ? 'var(--accent)' : 'var(--border)',
                background: statusFilter === status ? 'var(--accent-soft)' : 'var(--surface)',
              }}
            >
              <span className="field-label">{status}</span>
              <div className="stat-value">{reqCounts[status] ?? 0}</div>
              <span className="caption">of {requirements.length} requirements</span>
            </button>
          ))}
        </div>

        <Segmented
          label="Filter requirements by status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: `All (${requirements.length})` },
            { value: 'implemented', label: `Implemented (${reqCounts.implemented ?? 0})` },
            { value: 'partial', label: `Partial (${reqCounts.partial ?? 0})` },
            { value: 'unverifiable', label: `Unverifiable (${reqCounts.unverifiable ?? 0})` },
            { value: 'missing', label: `Missing (${reqCounts.missing ?? 0})` },
          ]}
        />

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Requirement & Deliverable</th>
                <th>Implementation & Evidence</th>
                <th>Recorded Result</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredReqs.map((item) => (
                <tr key={item.id}>
                  <td className="mono">{item.id}</td>
                  <td>
                    <strong>{item.requirement}</strong>
                    <div className="caption">{item.deliverable}</div>
                  </td>
                  <td>
                    <div>{item.implementation}</div>
                    <div className="caption" style={{ marginTop: 4 }}>
                      <Link2 size={13} style={{ display: 'inline', verticalAlign: 'middle' }} /> {item.evidence}
                    </div>
                  </td>
                  <td>{item.result}</td>
                  <td>
                    <span
                      className={`evidence-badge ${
                        item.status === 'implemented' ? 'actual' : item.status === 'missing' ? 'missing' : 'info'
                      }`}
                    >
                      {item.status === 'implemented' ? (
                        <Check size={14} />
                      ) : item.status === 'missing' ? (
                        <XCircle size={14} />
                      ) : (
                        <CircleDashed size={14} />
                      )}
                      <span>{item.status}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 22: CODE EXPLORER */}
      <section id="code" className="section-block stack-md">
        <SectionHeader
          id="code"
          number="22"
          eyebrow="Notebook Code Explorer"
          title="Read the real implementation, traced by cell."
          description="Search PyTorch and NumPy implementations from Copy_of_CI_Project.ipynb with explicit inputs, operations, and outputs."
        />

        <div className="card stack-md">
          <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '1 1 280px' }}>
              <Search size={19} className="accent" />
              <input
                type="search"
                className="input-field"
                value={codeQuery}
                onChange={(e) => setCodeQuery(e.target.value)}
                placeholder="Search snippets, operations, or cell numbers…"
                aria-label="Search code snippets"
              />
            </div>
            <span className="caption mono">{filteredCode.length} snippets</span>
          </div>

          <div className="row-wrap">
            {codeGroups.map((grp) => (
              <button
                key={grp}
                type="button"
                className={`btn sm ${codeGroup === grp ? 'primary' : ''}`}
                onClick={() => setCodeGroup(grp)}
              >
                {grp}
              </button>
            ))}
          </div>
        </div>

        <div className="stack-md">
          {filteredCode.map((item) => {
            const open = expandedCode.has(item.id);
            return (
              <article key={item.id} className="card stack-md" style={{ padding: 0, overflow: 'hidden' }}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() =>
                    setExpandedCode((curr) => {
                      const next = new Set(curr);
                      if (next.has(item.id)) next.delete(item.id);
                      else next.add(item.id);
                      return next;
                    })
                  }
                  style={{
                    width: '100%',
                    border: 0,
                    background: 'transparent',
                    padding: '18px 24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                    textAlign: 'left',
                  }}
                >
                  <div className="row-wrap">
                    <span className="evidence-badge info mono">CELL {item.cell}</span>
                    <div>
                      <strong style={{ display: 'block', fontSize: '1.1rem' }}>{item.title}</strong>
                      <span className="caption">
                        {item.group} · {item.purpose}
                      </span>
                    </div>
                  </div>
                  {open ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                </button>

                {open && (
                  <div className="stack-md" style={{ padding: '0 24px 24px' }}>
                    <div className="grid-2">
                      <div className="card" style={{ padding: 14, background: 'var(--bg-elevated)' }}>
                        <span className="field-label">Input</span>
                        <p className="small">{item.input}</p>
                      </div>
                      <div className="card" style={{ padding: 14, background: 'var(--bg-elevated)' }}>
                        <span className="field-label">Output</span>
                        <p className="small">{item.output}</p>
                      </div>
                    </div>
                    <CodeBlock code={item.code} title={`${item.title} · Cell ${item.cell}`} />
                    <div className="row-wrap caption">
                      <Info size={15} />
                      <span>
                        {item.operation} — {item.connection}
                      </span>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* SECTION 23: GLOSSARY */}
      <section id="glossary" className="section-block stack-md">
        <SectionHeader
          id="glossary"
          number="23"
          eyebrow="Scientific Glossary"
          title="Shared technical vocabulary."
          description="Search plain-language explanations, formal definitions, KaTeX equations, and exact project usage."
        />

        <div className="card row-wrap">
          <Search size={20} className="accent" />
          <input
            type="search"
            className="input-field"
            style={{ flex: 1 }}
            value={glossaryQuery}
            onChange={(e) => {
              setGlossaryQuery(e.target.value);
              setActiveTermIdx(0);
            }}
            placeholder="Search glossary terms, formulas, or concepts…"
            aria-label="Search glossary"
          />
          <span className="caption mono">{filteredGlossary.length} terms</span>
        </div>

        <div className="class-explorer-grid">
          <div className="card class-list-panel" style={{ maxHeight: 540, overflowY: 'auto' }} role="tablist" aria-label="Glossary terms">
            {filteredGlossary.map((entry, idx) => (
              <button
                key={entry.term}
                type="button"
                role="tab"
                aria-selected={currentTerm?.term === entry.term}
                className={`class-item-btn ${currentTerm?.term === entry.term ? 'active' : ''}`}
                onClick={() => setActiveTermIdx(idx)}
              >
                <div style={{ flex: 1 }}>
                  <strong style={{ display: 'block' }}>{entry.term}</strong>
                  <span className="caption" style={{ display: 'block' }}>
                    {entry.simple}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {currentTerm ? (
            <div className="card card-elevated stack-md" key={currentTerm.term}>
              <div className="spread">
                <span className="evidence-badge info">GLOSSARY TERM</span>
                <button
                  type="button"
                  className="btn sm"
                  onClick={() => onNavigate(SECTION_TO_CHAPTER[currentTerm.section] ?? 'overview', currentTerm.section)}
                >
                  <span>Jump to section</span>
                  <ArrowRight size={15} />
                </button>
              </div>
              <h3>{currentTerm.term}</h3>
              <div className="card" style={{ padding: 16, background: 'var(--bg-elevated)' }}>
                <span className="field-label">Plain Language</span>
                <p>{currentTerm.simple}</p>
              </div>
              <div className="card" style={{ padding: 16, background: 'var(--bg-elevated)' }}>
                <span className="field-label">Technical Definition</span>
                <p>{currentTerm.technical}</p>
              </div>
              {currentTerm.formula && (
                <div className="math-box">
                  <MathFormula formula={currentTerm.formula} display />
                </div>
              )}
              <Callout variant="info" title="In This Project">
                {currentTerm.project}
              </Callout>
            </div>
          ) : (
            <div className="card">No glossary terms match “{glossaryQuery}”.</div>
          )}
        </div>
      </section>
    </div>
  );
}
