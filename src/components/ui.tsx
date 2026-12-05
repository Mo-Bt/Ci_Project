import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from "lucide-react";
import katex from "katex";
import { useInView } from "../hooks/useInView";

export function Section({
  id,
  number,
  eyebrow,
  title,
  description,
  children,
  className = "",
}: {
  id: string;
  number: string;
  eyebrow: string;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  const { ref, inView } = useInView<HTMLElement>();
  return (
    <section id={id} ref={ref} className={`section ${className}`}>
      <div className="container">
        <div className={`section-head reveal ${inView ? "in-view" : ""}`}>
          <div>
            <div className="eyebrow">
              <span className="section-number">{number}</span>
              {eyebrow}
            </div>
            <h2>{title}</h2>
          </div>
          {description && <p className="lead">{description}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

export const Badge = EvidenceBadge;

export type EvidenceKind = "actual" | "simulation" | "missing" | "info";
export function EvidenceBadge({
  kind = "actual",
  children,
}: {
  kind?: EvidenceKind;
  children: ReactNode;
}) {
  const labels = {
    actual: "Actual project result",
    simulation: "Educational simulation",
    missing: "Not available",
    info: "Implementation note",
  };
  return (
    <span className={`badge ${kind}`}>
      <span className="dot" />
      {children ?? labels[kind]}
    </span>
  );
}

export function Callout({
  children,
  variant = "info",
  title,
}: {
  children: ReactNode;
  variant?: "info" | "warning" | "danger" | "success" | "simulation";
  title?: string;
}) {
  return (
    <div className={`callout ${variant}`}>
      {title && <strong>{title}. </strong>}
      {children}
    </div>
  );
}

export function RangeField({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format = (v) => String(v),
  disabled = false,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  format?: (value: number) => string;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div>
      <div className="control-label">
        <label htmlFor={id}>{label}</label>
        <span className="control-value">{format(value)}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}

export function NumberField({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="check">
      <span>{label}</span>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  label?: string;
}) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={String(option.value)}
          type="button"
          className={value === option.value ? "active" : ""}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Tabs<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  label?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const current = options.findIndex((option) => option.value === value);
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? options.length - 1
          : (current + (event.key === "ArrowRight" ? 1 : -1) + options.length) %
            options.length;
    onChange(options[next].value);
    const tabs =
      ref.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    tabs?.[next]?.focus();
  };
  return (
    <div
      className="tabs"
      role="tablist"
      aria-label={label}
      ref={ref}
      onKeyDown={onKeyDown}
    >
      {options.map((option) => (
        <button
          key={option.value}
          role="tab"
          aria-selected={value === option.value}
          tabIndex={value === option.value ? 0 : -1}
          className={`tab ${value === option.value ? "active" : ""}`}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Math({
  formula,
  display = false,
}: {
  formula: string;
  display?: boolean;
}) {
  const html = katex.renderToString(formula, {
    throwOnError: false,
    displayMode: display,
    strict: false,
  });
  return (
    <span
      className={display ? "math-display" : ""}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

const tokenPattern =
  /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|#.*$|\b(?:def|class|return|if|else|elif|for|in|while|import|from|as|with|try|except|raise|assert|True|False|None|not|and|or|lambda)\b|\b(?:nn|np|torch|F)\b|\b\d+(?:\.\d+)?(?:e-?\d+)?\b)/gm;

export function CodeBlock({
  code,
  language = "python",
  title,
  maxHeight,
}: {
  code: string;
  language?: string;
  title?: string;
  maxHeight?: number;
}) {
  const [copied, setCopied] = useState(false);
  const lines = code.split("\n");
  const renderLine = (line: string) =>
    line.split(tokenPattern).map((token, index) => {
      let cls = "";
      if (/^["']/.test(token)) cls = "tok-str";
      else if (/^#/.test(token)) cls = "tok-comment";
      else if (/^\d/.test(token)) cls = "tok-num";
      else if (/^(nn|np|torch|F)$/.test(token)) cls = "tok-fn";
      else if (
        /^(def|class|return|if|else|elif|for|in|while|import|from|as|with|try|except|raise|assert|True|False|None|not|and|or|lambda)$/.test(
          token,
        )
      )
        cls = "tok-key";
      return (
        <span key={index} className={cls}>
          {token}
        </span>
      );
    });
  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div className="code-block">
      <div className="code-head">
        <span>{title ?? language}</span>
        <button className="btn ghost small" onClick={copy}>
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div className="code-body" style={maxHeight ? { maxHeight } : undefined}>
        <div className="line-numbers" aria-hidden="true">
          {lines.map((_, index) => (
            <div key={index}>{index + 1}</div>
          ))}
        </div>
        <pre>
          <code>
            {lines.map((line, index) => (
              <div key={index}>{renderLine(line) || " "}</div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}

export function PlaybackControls({
  playing,
  onPlay,
  onPause,
  onReset,
  onStepBack,
  onStepForward,
  reverse = false,
}: {
  playing: boolean;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  reverse?: boolean;
}) {
  return (
    <div className="playback" role="group" aria-label="Animation controls">
      <button
        className="icon-btn"
        onClick={onReset}
        aria-label="Reset animation"
        title="Reset"
      >
        <RotateCcw size={15} />
      </button>
      <button
        className="icon-btn"
        onClick={onStepBack}
        aria-label="Step backward"
        title="Step backward"
      >
        <SkipBack size={15} />
      </button>
      <button
        className="icon-btn active"
        onClick={playing ? onPause : onPlay}
        aria-label={
          playing
            ? "Pause animation"
            : reverse
              ? "Play in reverse"
              : "Play animation"
        }
        title={playing ? "Pause" : "Play"}
      >
        {playing ? <Pause size={16} /> : <Play size={16} />}
      </button>
      <button
        className="icon-btn"
        onClick={onStepForward}
        aria-label="Step forward"
        title="Step forward"
      >
        <SkipForward size={15} />
      </button>
    </div>
  );
}

export function DetailDisclosure({
  title,
  children,
  open = false,
}: {
  title: string;
  children: ReactNode;
  open?: boolean;
}) {
  return (
    <details className="report-table card" open={open}>
      <summary>
        {title}
        <ChevronDown size={14} style={{ float: "right" }} />
      </summary>
      {children}
    </details>
  );
}

export function SectionLink({
  target,
  children,
}: {
  target: string;
  children: ReactNode;
}) {
  return (
    <a className="btn ghost small" href={`#${target}`}>
      {children}
      <ArrowRight size={13} />
    </a>
  );
}

export function EmptyState({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="inspector-placeholder">
      <div>
        <strong className="muted">{title}</strong>
        {children && (
          <p className="tiny" style={{ marginTop: 8 }}>
            {children}
          </p>
        )}
      </div>
    </div>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useDelayedFlag(ms = 200) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), ms);
    return () => window.clearTimeout(timer);
  }, [ms]);
  return ready;
}
