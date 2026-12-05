import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Binary,
  BookOpen,
  BrainCircuit,
  ChevronRight,
  Database,
  GitBranch,
  Image as ImageIcon,
  Layers3,
  ScanSearch,
  Sparkles,
} from "lucide-react";
import { classes, project } from "../../data/project";
import { pipelineStages } from "../../data/architecture";
import { EvidenceBadge, Section } from "../ui";

export function Hero() {
  const [latentPoints, setLatentPoints] = useState<
    { x: number; y: number; label: number }[]
  >([]);
  useEffect(() => {
    fetch("/data/latents-meta.json")
      .then((response) => response.json())
      .then((data) => setLatentPoints(data.points.slice(0, 220)))
      .catch(() => setLatentPoints([]));
  }, []);

  return (
    <section id="overview" className="hero" aria-labelledby="hero-title">
      <div className="hero-intro">
        <div className="hero-kicker">
          <span className="section-number">MILESTONE 01</span>
          <span>{project.course}</span>
          <span className="hero-kicker-rule" />
          <span>Research workspace</span>
        </div>
        <div className="hero-title-grid">
          <h1 id="hero-title">
            Learning images
            <br />
            <em>without labels.</em>
          </h1>
          <div className="hero-deck">
            <p>
              A traceable study of convolutional variational autoencoders, the
              geometry they learn, and what that geometry is worth for
              classification.
            </p>
            <div className="hero-actions">
              <button
                className="btn primary"
                onClick={() =>
                  document
                    .getElementById("pipeline")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                Start the investigation
                <ArrowDown size={16} />
              </button>
              <a className="btn ghost" href="#evaluation">
                Read the findings
                <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </div>
        <div className="hero-findings">
          <div className="finding-answer">
            <span className="finding-label">
              <span className="status-dot" />
              The short answer
            </span>
            <p>
              Yes—but the representation is{" "}
              <strong>not automatically useful</strong>. Fine-tuning the
              selected VAE reaches <strong>66.3% mean TEST accuracy</strong>,
              compared with <strong>72.0%</strong> for the same architecture
              trained from scratch. A frozen linear probe reaches only{" "}
              <strong>37.6%</strong>.
            </p>
            <span className="finding-caveat">
              Means over seeds 0–2; the best individual project-trained run is
              the supervised baseline at 73.2%.
            </span>
          </div>
          <div className="finding-stat">
            <span>Fine-tuned VAE</span>
            <strong>
              66.3<span>%</span>
            </strong>
            <small>Mean TEST accuracy · seeds 0–2</small>
          </div>
          <div className="finding-stat">
            <span>Supervised baseline</span>
            <strong>
              72.0<span>%</span>
            </strong>
            <small>Mean TEST accuracy · random initialization</small>
          </div>
          <div className="finding-stat">
            <span>Frozen linear probe</span>
            <strong>
              37.6<span>%</span>
            </strong>
            <small>Representation alone is insufficient</small>
          </div>
        </div>
        <div className="hero-scroll">
          <span>
            <ArrowDown size={14} />
            Scroll to explore
          </span>
          <span>20 sections · 5 chapters · notebook-verified evidence</span>
        </div>
      </div>
      <div className="hero-visual-wrap">
        <div className="hero-visual">
          <div
            className="hero-stage"
            aria-label="ImageNet images pass through a convolutional encoder into a latent space and decoder."
          >
            <div className="hero-diagram">
              <div className="diagram-topline">
                <span className="mono tiny muted">REPRESENTATION LEARNING</span>
                <EvidenceBadge>Notebook architecture</EvidenceBadge>
              </div>
              <svg
                className="hero-wires"
                viewBox="0 0 500 530"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="wire">
                    <stop stopColor="#4aa8ff" />
                    <stop offset=".5" stopColor="#a78bfa" />
                    <stop offset="1" stopColor="#22d3ee" />
                  </linearGradient>
                </defs>
                <path d="M92 150 C170 150 170 130 200 130" />
                <path d="M300 130 C365 130 350 160 395 160" />
                <path d="M395 245 C350 260 300 330 270 355" />
                <path d="M200 390 C160 390 145 350 90 350" />
              </svg>
              <div className="flow-node flow-input">
                <img
                  className="flow-image"
                  src="/assets/samples/cocker-spaniel-1.webp"
                  alt="Cocker spaniel sample"
                />
                <div className="node-label">Image · 64²</div>
              </div>
              <div className="flow-node flow-encoder">
                <div className="encoder-stack">
                  {[64, 128, 256, 512].map((channels, index) => (
                    <div key={channels}>
                      <span>{channels}</span>
                      <i
                        style={{
                          width: `${54 - index * 9}px`,
                          height: `${54 - index * 9}px`,
                          opacity: 1 - index * 0.13,
                        }}
                      />
                    </div>
                  ))}
                </div>
                <div className="node-label">Encoder · 4 stages</div>
              </div>
              <div className="flow-node flow-latent">
                <LatentMini points={latentPoints} />
                <div className="node-label">μ · 128 dimensions</div>
              </div>
              <div className="flow-node flow-decoder">
                <div className="decoder-stack">
                  <Sparkles size={22} />
                  <span>NN ×2</span>
                  <strong>x̂</strong>
                </div>
                <div className="node-label">Decoder</div>
              </div>
              <div
                className="flow-node flow-output"
                style={{ left: "6%", bottom: "13%" }}
              >
                <img
                  className="flow-image"
                  src="/assets/interpolation/cocker-loaf-0.webp"
                  alt="Recorded decoder output"
                />
                <div className="node-label">Reconstruction</div>
              </div>
              <div className="diagram-note">
                <Binary size={13} />
                <span>z = μ + σ ⊙ ε</span>
              </div>
            </div>
          </div>
          <div className="hero-scale">
            <div>
              <strong>13,318</strong>
              <span>images</span>
            </div>
            <div>
              <strong>10</strong>
              <span>classes</span>
            </div>
            <div>
              <strong>6</strong>
              <span>VAE runs</span>
            </div>
            <div>
              <strong>128-D</strong>
              <span>selected latent</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function LatentMini({
  points,
}: {
  points: { x: number; y: number; label: number }[];
}) {
  const max = Math.max(
    ...points.map((point) => Math.abs(point.x) + Math.abs(point.y)),
    1,
  );
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle
        cx="50"
        cy="50"
        r="38"
        fill="none"
        stroke="rgba(148,163,184,.12)"
      />
      <circle
        cx="50"
        cy="50"
        r="24"
        fill="none"
        stroke="rgba(148,163,184,.08)"
      />
      {points.map((point, index) => (
        <circle
          key={index}
          cx={50 + (point.x / max) * 40}
          cy={50 + (point.y / max) * 40}
          r="1.5"
          fill={classes[point.label]?.color}
          opacity=".8"
        />
      ))}
    </svg>
  );
}

export function PipelineSection() {
  const [active, setActive] = useState("vae");
  const stage = pipelineStages.find((item) => item.id === active)!;
  return (
    <Section
      id="pipeline"
      number="02"
      eyebrow="The research pipeline"
      title="From pixels to evidence."
      description="Nine connected stages. Select any stage to inspect its real inputs, outputs, implementation evidence, and destination in this website."
    >
      <div
        className="pipeline-map"
        role="tablist"
        aria-label="Project pipeline stages"
      >
        {pipelineStages.map((item, index) => (
          <div className="pipeline-item" key={item.id}>
            <button
              role="tab"
              aria-selected={active === item.id}
              className={`pipeline-node ${active === item.id ? "active" : ""}`}
              onClick={() => setActive(item.id)}
            >
              <span className="pipeline-index">{item.index}</span>
              {index === 0 ? (
                <Database size={19} />
              ) : index === 4 ? (
                <BrainCircuit size={19} />
              ) : index === 7 ? (
                <ScanSearch size={19} />
              ) : index === 8 ? (
                <Layers3 size={19} />
              ) : (
                <Layers3 size={19} />
              )}
              <strong>{item.short}</strong>
            </button>
            {index < pipelineStages.length - 1 && (
              <ChevronRight className="pipeline-chevron" size={16} />
            )}
          </div>
        ))}
      </div>
      <div className="pipeline-detail card" key={stage.id}>
        <div className="pipeline-detail-copy">
          <div className="eyebrow">
            <span className="section-number">STAGE {stage.index}</span>
            {stage.title}
          </div>
          <h3>{stage.output}</h3>
          <p className="muted">{stage.why}</p>
          <div className="row">
            <a className="btn ghost small" href={`#${stage.target}`}>
              Open related section
              <ArrowRight size={13} />
            </a>
            <EvidenceBadge kind={stage.id === "prepare" ? "missing" : "actual"}>
              {stage.id === "prepare"
                ? "Builder unavailable"
                : "Notebook-backed"}
            </EvidenceBadge>
          </div>
        </div>
        <div className="pipeline-io">
          <div>
            <span>INPUT</span>
            <strong>{stage.input}</strong>
          </div>
          <ArrowRight size={18} />
          <div>
            <span>OUTPUT</span>
            <strong>{stage.output}</strong>
          </div>
          <div className="pipeline-evidence">
            <BookOpen size={14} />
            <span>{stage.evidence}</span>
          </div>
        </div>
      </div>
      <div className="pipeline-legend">
        <span>
          <i
            className="legend-swatch"
            style={{ "--c": "var(--green)" } as React.CSSProperties}
          />
          Recorded implementation/result
        </span>
        <span>
          <i
            className="legend-swatch"
            style={{ "--c": "#facc15" } as React.CSSProperties}
          />
          Educational browser calculation
        </span>
        <span>
          <i
            className="legend-swatch"
            style={{ "--c": "var(--red)" } as React.CSSProperties}
          />
          Unavailable or unverifiable
        </span>
      </div>
    </Section>
  );
}

export function DatasetSection() {
  const [selected, setSelected] = useState(1);
  const current = classes[selected];
  return (
    <Section
      id="dataset"
      number="03"
      eyebrow="Dataset explorer"
      title="Ten classes. One controlled split."
      description="The notebook starts from a prepared ImageNet subset. This explorer exposes the verified shapes and splits without redistributing any ImageNet image."
    >
      <div className="dataset-summary card">
        <div>
          <span className="mini-tag">VERIFIED ARRAY</span>
          <strong className="mono">(13,318, 64, 64, 3)</strong>
          <span>uint8 · NHWC</span>
        </div>
        <div>
          <span>Labels</span>
          <strong className="mono">(13,318,)</strong>
        </div>
        <div>
          <span>TRAIN</span>
          <strong>11,536</strong>
          <span>86.62%</span>
        </div>
        <div>
          <span>VAL</span>
          <strong>1,282</strong>
          <span>9.63%</span>
        </div>
        <div>
          <span>TEST</span>
          <strong>500</strong>
          <span>3.75% · official</span>
        </div>
      </div>
      <div className="class-explorer">
        <div
          className="class-list card"
          role="tablist"
          aria-label="ImageNet classes"
        >
          {classes.map((item) => (
            <button
              key={item.id}
              role="tab"
              aria-selected={selected === item.id}
              className={`class-row ${selected === item.id ? "active" : ""}`}
              onClick={() => setSelected(item.id)}
            >
              <span
                className="class-color"
                style={{ background: item.color }}
              />
              <span className="class-id mono">{item.id}</span>
              <strong>{item.name}</strong>
              <span className="class-count mono">{item.valCount}</span>
              <ChevronRight size={14} />
            </button>
          ))}
        </div>
        <div className="class-detail card" key={current.id}>
          <div className="spread">
            <div>
              <span className="eyebrow" style={{ marginBottom: 10 }}>
                CLASS {current.id}
              </span>
              <h3>{current.name}</h3>
            </div>
            <span
              className="class-big-id mono"
              style={{ color: current.color }}
            >
              {String(current.id).padStart(2, "0")}
            </span>
          </div>
          <p className="muted">{current.description}</p>
          <div className="class-metrics">
            <div>
              <span>VAL</span>
              <strong>{current.valCount}</strong>
            </div>
            <div>
              <span>TEST</span>
              <strong>{current.testCount}</strong>
            </div>
            <div>
              <span>TRAIN</span>
              <strong>{current.trainCount ?? "Not recorded"}</strong>
            </div>
          </div>
          <div className="class-sample-grid">
            {current.samples.length ? (
              current.samples.map((src, index) => (
                <figure key={src}>
                  <img
                    src={src}
                    alt={`${current.name} notebook validation example ${index + 1}`}
                    loading="lazy"
                  />
                  <figcaption>VAL sample {index + 1}</figcaption>
                </figure>
              ))
            ) : (
              <div className="no-samples">
                <ImageIcon size={26} />
                <strong>No class-specific sample crop available</strong>
                <p className="tiny muted">
                  The notebook's shared class grid is available in the
                  latent-space section. No placeholder is presented as a real
                  image.
                </p>
              </div>
            )}
          </div>
          {current.overlap && (
            <div className="class-overlap">
              <GitBranch size={16} />
              <span>{current.overlap}</span>
            </div>
          )}
        </div>
      </div>
      <div className="grid-2" style={{ marginTop: 20 }}>
        <div className="callout success" title="Verified">
          <strong>11,536 + 1,282 + 500 = 13,318.</strong> The notebook asserts
          pairwise disjoint splits and full coverage.
        </div>
        <div className="callout warning" title="Unavailable">
          <strong>
            Per-class TRAIN counts and raw conversion logs are unavailable.
          </strong>{" "}
          The prepared arrays exist in the notebook, but the source-image subset
          builder is not included.
        </div>
      </div>
    </Section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div>
            <a href="#overview" className="brand">
              <span className="brand-mark">
                <BookOpen size={18} />
              </span>
              <span className="brand-name">
                Latent<span>Lab</span>
              </span>
            </a>
            <p className="muted small" style={{ maxWidth: 420, marginTop: 14 }}>
              An interactive, evidence-labeled companion to the supplied
              Computational Intelligence Milestone 1 notebook.
            </p>
          </div>
          <div className="footer-links">
            <a href="#pipeline">Pipeline</a>
            <a href="#architecture">Architecture</a>
            <a href="#evaluation">Results</a>
            <a href="#coverage">Coverage</a>
            <a href="#code">Code</a>
          </div>
          <div className="footer-evidence">
            <EvidenceBadge>Notebook-backed</EvidenceBadge>
            <EvidenceBadge kind="simulation">Educational labs</EvidenceBadge>
            <EvidenceBadge kind="missing">
              Unavailable artifacts disclosed
            </EvidenceBadge>
          </div>
        </div>
        <div className="footer-bottom">
          <span>Milestone 1 only · no Milestone 2 experiments</span>
          <span>
            Source: <code>Copy_of_CI_Project.ipynb</code> · zero-based cell
            references
          </span>
          <a href="#overview">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
