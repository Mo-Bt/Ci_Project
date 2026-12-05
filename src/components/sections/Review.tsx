import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  CircleDashed,
  Info,
  Link2,
  Search,
  XCircle,
} from "lucide-react";
import { codeSnippets } from "../../data/codeSnippets";
import {
  glossary,
  requirements,
  type EvidenceStatus,
} from "../../data/project";
import { Callout, CodeBlock, Math as MathTex, Section, Segmented } from "../ui";

export function CoverageSection() {
  const [filter, setFilter] = useState<"all" | EvidenceStatus>("all");
  const filtered = requirements.filter(
    (item) => filter === "all" || item.status === filter,
  );
  const counts = requirements.reduce<Record<string, number>>((result, item) => {
    result[item.status] = (result[item.status] ?? 0) + 1;
    return result;
  }, {});
  return (
    <Section
      id="coverage"
      number="18"
      eyebrow="Requirements coverage"
      title="What is proven—and what is not."
      description="Eighteen requirements are mapped to implementation, recorded evidence, and honest status. Missing artifacts are not presented as completed deliverables."
    >
      <div className="coverage-summary">
        <div className="coverage-score">
          <div
            className="coverage-ring"
            style={
              {
                "--p": `${(counts.implemented / requirements.length) * 100}%`,
              } as React.CSSProperties
            }
          >
            <strong>
              {counts.implemented}
              <span>/{requirements.length}</span>
            </strong>
          </div>
          <div>
            <h3>Implemented requirements</h3>
            <p className="muted small">
              Status reflects the supplied repository and recorded notebook
              outputs—not this website's feature count.
            </p>
          </div>
        </div>
        <div className="coverage-counts">
          {(
            [
              "implemented",
              "partial",
              "unverifiable",
              "missing",
            ] as EvidenceStatus[]
          ).map((status) => (
            <button
              key={status}
              className={filter === status ? "active" : ""}
              onClick={() => setFilter(filter === status ? "all" : status)}
            >
              <span className={`status-square ${status}`} />
              <strong>{counts[status]}</strong>
              <span>{status}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="spread" style={{ margin: "22px 0 14px" }}>
        <Segmented
          label="Filter requirement status"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: `All ${requirements.length}` },
            {
              value: "implemented",
              label: `Implemented ${counts.implemented}`,
            },
            { value: "partial", label: `Partial ${counts.partial}` },
            {
              value: "unverifiable",
              label: `Unverifiable ${counts.unverifiable}`,
            },
            { value: "missing", label: `Missing ${counts.missing}` },
          ]}
        />
        <span className="tiny muted">Official PDF + notebook cross-check</span>
      </div>
      <div className="requirements-table table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Requirement / deliverable</th>
              <th>Implementation & evidence</th>
              <th>Recorded result</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <tr key={item.id}>
                <td className="mono">{item.id}</td>
                <td>
                  <strong>{item.requirement}</strong>
                  <div className="tiny muted">{item.deliverable}</div>
                </td>
                <td>
                  {item.implementation}
                  <div className="tiny muted" style={{ marginTop: 5 }}>
                    <Link2
                      size={11}
                      style={{ display: "inline", verticalAlign: "middle" }}
                    />{" "}
                    {item.evidence}
                  </div>
                </td>
                <td>{item.result}</td>
                <td>
                  <span className={`status-badge ${item.status}`}>
                    {item.status === "implemented" ? (
                      <Check size={12} />
                    ) : item.status === "missing" ? (
                      <XCircle size={12} />
                    ) : (
                      <CircleDashed size={12} />
                    )}
                    {item.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid-2 bottom-gap">
        <Callout variant="warning" title="Partial coverage">
          Training curves contain 300 recorded epoch points. Per-epoch VAL
          BCE/KL was not exported. The VAL reconstruction figure is referenced
          by implementation but absent from supplied outputs.
        </Callout>
        <Callout variant="danger" title="Unverifiable submission artifacts">
          Checkpoint hashes, per-image prediction records, a contribution
          report, and final report submission cannot be verified from the
          supplied repository.
        </Callout>
      </div>
    </Section>
  );
}

export function CodeSection() {
  const [group, setGroup] = useState("All");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["loss"]));
  const groups = [
    "All",
    ...Array.from(new Set(codeSnippets.map((item) => item.group))),
  ];
  const filtered = useMemo(
    () =>
      codeSnippets.filter(
        (item) =>
          (group === "All" || item.group === group) &&
          `${item.title} ${item.purpose} ${item.code} cell ${item.cell}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [group, query],
  );
  const toggle = (id: string) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  return (
    <Section
      id="code"
      number="19"
      eyebrow="Traceable code explorer"
      title="Read the implementation, not a paraphrase."
      description="Search notebook snippets by stage, cell, or code. Every snippet states its input, operation, output, and downstream connection. Private environment paths are generalized."
    >
      <div className="code-toolbar card">
        <div className="search-field">
          <Search size={16} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search code, operations, or cell numbers…"
            aria-label="Search code snippets"
          />
          {query && (
            <button
              className="icon-btn"
              style={{ width: 28, height: 28 }}
              onClick={() => setQuery("")}
              aria-label="Clear code search"
            >
              ×
            </button>
          )}
        </div>
        <div className="code-group-filter">
          {groups.map((item) => (
            <button
              key={item}
              className={group === item ? "active" : ""}
              onClick={() => setGroup(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <span className="tiny muted">{filtered.length} snippets</span>
      </div>
      <div className="code-list">
        {filtered.map((item) => {
          const open = expanded.has(item.id);
          return (
            <article
              className={`code-item card ${open ? "open" : ""}`}
              key={item.id}
            >
              <button
                className="code-item-head"
                onClick={() => toggle(item.id)}
                aria-expanded={open}
              >
                <span className="code-cell mono">CELL {item.cell}</span>
                <span className="code-title">
                  <strong>{item.title}</strong>
                  <small>
                    {item.group} · {item.purpose}
                  </small>
                </span>
                <span className="code-open-icon">
                  {open ? (
                    <ChevronDown size={17} />
                  ) : (
                    <ChevronRight size={17} />
                  )}
                </span>
              </button>
              {open && (
                <div className="code-item-body">
                  <div className="code-io">
                    <div>
                      <span>INPUT</span>
                      <p>{item.input}</p>
                    </div>
                    <div>
                      <span>OPERATION</span>
                      <p>{item.operation}</p>
                    </div>
                    <div>
                      <span>OUTPUT</span>
                      <p>{item.output}</p>
                    </div>
                    <div>
                      <span>CONNECTION</span>
                      <p>{item.connection}</p>
                    </div>
                  </div>
                  <CodeBlock
                    code={item.code}
                    title={`${item.title} · Cell ${item.cell}`}
                  />
                  <div className="code-source">
                    <Info size={13} />
                    Generalized from notebook Cell {item.cell}. Logic is
                    preserved; environment-specific absolute paths and unrelated
                    setup are omitted.
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
      {filtered.length === 0 && (
        <div className="empty-search">
          <Search size={28} />
          <h3>No snippets match “{query}”</h3>
          <p className="muted small">
            Try a broader term such as “loss”, “encoder”, “validation”, or “57”.
          </p>
          <button
            className="btn ghost small"
            onClick={() => {
              setQuery("");
              setGroup("All");
            }}
          >
            Reset search
          </button>
        </div>
      )}
    </Section>
  );
}

export function GlossarySection() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  useEffect(() => {
    const selectTerm = (event: Event) => {
      const term = (event as CustomEvent<string>).detail;
      const index = glossary.findIndex((item) => item.term === term);
      if (index < 0) return;
      sessionStorage.removeItem("latentlab:glossary-term");
      setQuery("");
      setActive(index);
    };
    const pending = sessionStorage.getItem("latentlab:glossary-term");
    if (pending)
      selectTerm(
        new CustomEvent("latentlab:glossary-term", { detail: pending }),
      );
    window.addEventListener("latentlab:glossary-term", selectTerm);
    return () =>
      window.removeEventListener("latentlab:glossary-term", selectTerm);
  }, []);
  const filtered = useMemo(
    () =>
      glossary.filter((item) =>
        `${item.term} ${item.simple} ${item.technical} ${item.project}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [query],
  );
  const current = filtered[active] ?? filtered[0];
  return (
    <Section
      id="glossary"
      number="20"
      eyebrow="Technical glossary"
      title="A shared language for the project."
      description="Search plain-language explanations, technical definitions, formulas, and the exact project-specific meaning of each term."
    >
      <div className="glossary-search card">
        <Search size={19} />
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          placeholder="Search terms, formulas, or project details…"
          aria-label="Search glossary"
        />
        <span className="tiny muted">{filtered.length} terms</span>
      </div>
      <div className="glossary-layout">
        <div
          className="glossary-list card"
          role="tablist"
          aria-label="Glossary terms"
        >
          {filtered.map((item, index) => (
            <div className="glossary-entry" key={item.term}>
              <button
                role="tab"
                aria-selected={current?.term === item.term}
                className={current?.term === item.term ? "active" : ""}
                onClick={() => setActive(index)}
              >
                <strong>{item.term}</strong>
                <span>{item.simple}</span>
              </button>
              <a
                href={`#${item.section}`}
                aria-label={`Open ${item.term} section`}
              >
                <ArrowUpRight size={14} />
              </a>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="inspector-placeholder">
              <Search size={22} />
              <p className="muted small">No glossary terms match “{query}”.</p>
            </div>
          )}
        </div>
        {current ? (
          <div className="glossary-detail card" key={current.term}>
            <div className="spread">
              <span className="eyebrow" style={{ margin: 0 }}>
                TERM{" "}
                {String(
                  glossary.findIndex((item) => item.term === current.term) + 1,
                ).padStart(2, "0")}
              </span>
              <a className="btn ghost small" href={`#${current.section}`}>
                Related section
                <ArrowRight size={13} />
              </a>
            </div>
            <h3>{current.term}</h3>
            <div className="glossary-layer">
              <span>PLAIN LANGUAGE</span>
              <p>{current.simple}</p>
            </div>
            <div className="glossary-layer">
              <span>TECHNICAL</span>
              <p>{current.technical}</p>
            </div>
            {current.formula && (
              <div className="math-box">
                <MathTex formula={current.formula} display />
              </div>
            )}
            <div className="glossary-layer project">
              <span>IN THIS PROJECT</span>
              <p>{current.project}</p>
            </div>
          </div>
        ) : null}
      </div>
    </Section>
  );
}
