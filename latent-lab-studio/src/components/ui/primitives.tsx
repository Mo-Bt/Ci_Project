import { type ReactNode, useEffect, useId, useState } from 'react';
import { Check, Copy, Maximize2, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import katex from 'katex';
import { usePointerSpotlight } from '../../hooks/usePointerSpotlight';
import { useLightbox } from '../../context/LightboxContext';
import { assetUrl } from '../../utils/assets';

export function SectionHeader({
  id,
  number,
  eyebrow,
  title,
  description,
  actions,
}: {
  id: string;
  number: string;
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="section-header" id={`${id}-heading`}>
      <div className="section-header-copy">
        <div className="eyebrow">
          <span>{number}</span>
          <span>{eyebrow}</span>
        </div>
        <h2>{title}</h2>
        {description && <p className="section-lead">{description}</p>}
      </div>
      {actions && <div className="row-wrap">{actions}</div>}
    </div>
  );
}

export function SpotlightCard({
  children,
  className = '',
  elevated = false,
}: {
  children: ReactNode;
  className?: string;
  elevated?: boolean;
}) {
  const { onMouseMove } = usePointerSpotlight<HTMLDivElement>();
  return (
    <div
      onMouseMove={onMouseMove}
      className={`card spotlight-card ${elevated ? 'card-elevated' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

export type EvidenceKind = 'actual' | 'simulation' | 'missing' | 'info';

export function EvidenceBadge({ kind = 'actual', children }: { kind?: EvidenceKind; children?: ReactNode }) {
  const defaults: Record<EvidenceKind, string> = {
    actual: 'Actual project result',
    simulation: 'Browser calculation',
    missing: 'Not available',
    info: 'Implementation note',
  };
  return (
    <span className={`evidence-badge ${kind}`}>
      <span className="dot" aria-hidden="true" />
      <span>{children ?? defaults[kind]}</span>
    </span>
  );
}

export function Callout({
  children,
  variant = 'info',
  title,
}: {
  children: ReactNode;
  variant?: 'info' | 'warning' | 'danger' | 'success' | 'simulation';
  title?: string;
}) {
  return (
    <div className={`callout ${variant}`} role="note">
      {title && <strong className="callout-title">{title}. </strong>}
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
    <div className="range-field">
      <div className="range-header">
        <label htmlFor={id}>{label}</label>
        <span className="range-value">{format(value)}</span>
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

export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={String(option.value)}
          type="button"
          className={value === option.value ? 'active' : ''}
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
  label: string;
}) {
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="tab"
          aria-selected={value === option.value}
          className={`tab-btn ${value === option.value ? 'active' : ''}`}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function MathFormula({ formula, display = false }: { formula: string; display?: boolean }) {
  const html = katex.renderToString(formula, {
    throwOnError: false,
    displayMode: display,
    strict: false,
  });
  return <span className={display ? 'math-display' : ''} dangerouslySetInnerHTML={{ __html: html }} />;
}

const TOKEN_PATTERN =
  /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|#.*$|\b(?:def|class|return|if|else|elif|for|in|while|import|from|as|with|try|except|raise|assert|True|False|None|not|and|or|lambda)\b|\b(?:nn|np|torch|F)\b|\b\d+(?:\.\d+)?(?:e-?\d+)?\b)/gm;

export function CodeBlock({
  code,
  title,
  maxHeight,
}: {
  code: string;
  title?: string;
  maxHeight?: number;
}) {
  const [copied, setCopied] = useState(false);
  const lines = code.split('\n');

  const renderLine = (line: string) =>
    line.split(TOKEN_PATTERN).map((token, index) => {
      let cls = '';
      if (/^["']/.test(token)) cls = 'tok-str';
      else if (/^#/.test(token)) cls = 'tok-comment';
      else if (/^\d/.test(token)) cls = 'tok-num';
      else if (/^(nn|np|torch|F)$/.test(token)) cls = 'tok-lib';
      else if (
        /^(def|class|return|if|else|elif|for|in|while|import|from|as|with|try|except|raise|assert|True|False|None|not|and|or|lambda)$/.test(
          token,
        )
      )
        cls = 'tok-kw';
      return cls ? (
        <span key={index} className={cls}>
          {token}
        </span>
      ) : (
        token
      );
    });

  return (
    <div className="code-block">
      <div className="code-head">
        <span>{title ?? 'python'}</span>
        <button
          type="button"
          className="btn sm ghost"
          style={{ color: '#e2e8f0', borderColor: 'rgba(255,255,255,0.2)' }}
          onClick={() => {
            navigator.clipboard?.writeText(code);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1600);
          }}
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <div className="code-body" style={maxHeight ? { maxHeight } : undefined}>
        <pre>
          {lines.map((line, index) => (
            <div className="code-line" key={index}>
              <span className="code-ln">{index + 1}</span>
              <span>{line ? renderLine(line) : ' '}</span>
            </div>
          ))}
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
}: {
  playing: boolean;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
}) {
  return (
    <div className="playback-bar">
      <button type="button" className="btn sm" onClick={onStepBack} aria-label="Step backward">
        <SkipBack size={16} />
        <span>Prev</span>
      </button>
      <button
        type="button"
        className="btn sm primary"
        onClick={playing ? onPause : onPlay}
        aria-label={playing ? 'Pause playback' : 'Play sequence'}
      >
        {playing ? <Pause size={16} /> : <Play size={16} />}
        <span>{playing ? 'Pause' : 'Play'}</span>
      </button>
      <button type="button" className="btn sm" onClick={onStepForward} aria-label="Step forward">
        <span>Next</span>
        <SkipForward size={16} />
      </button>
      <button type="button" className="btn sm ghost" onClick={onReset} aria-label="Reset sequence">
        <RotateCcw size={16} />
        <span>Reset</span>
      </button>
    </div>
  );
}

export function FigureCard({
  src,
  alt,
  caption,
}: {
  src: string;
  alt: string;
  caption: string;
}) {
  const { openLightbox } = useLightbox();
  const resolved = assetUrl(src);
  return (
    <figure className="figure-card">
      <button
        type="button"
        className="figure-trigger"
        onClick={() => openLightbox({ src: resolved, alt, caption })}
        aria-label={`Inspect full-size figure: ${alt}`}
      >
        <img src={resolved} alt={alt} loading="lazy" />
        <span className="figure-zoom-pill">
          <Maximize2 size={14} />
          <span>Inspect figure</span>
        </span>
      </button>
      <figcaption className="figure-caption">{caption}</figcaption>
    </figure>
  );
}

export function AnimatedMetric({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
}) {
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 550;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(value * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString('en-US');

  return (
    <span className="tabular">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
