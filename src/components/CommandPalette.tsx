import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Command, Search, X } from 'lucide-react';
import { navigation } from './sections/Overview';

const descriptions: Record<string, string> = {
  overview: 'Research question, scope, and project snapshot',
  pipeline: 'Follow the nine stages from images to evaluation',
  dataset: 'ImageNet classes, data shapes, and train/validation/test split',
  'pixel-lab': 'Inspect pixels, RGB channels, and image values',
  preprocessing: 'Resize, normalize, and convert NHWC to NCHW',
  convolution: 'Experiment with kernels, stride, padding, and feature maps',
  architecture: 'Explore encoder, latent heads, and decoder',
  'math-lab': 'Reparameterization, reconstruction loss, and KL divergence',
  training: 'Training configuration, six runs, and learning curves',
  experiments: 'Compare all six controlled VAE experiments',
  'latent-space': 'Explore recorded t-SNE coordinates and class overlap',
  traversal: 'Move through recorded active latent dimensions',
  interpolation: 'Inspect recorded latent interpolation sequences',
  classification: 'Compare frozen probes, fine-tuning, and supervised learning',
  'classification-demo': 'Explore the recorded confusion matrix honestly',
  'label-efficiency': 'Compare 10% and 100% label budgets',
  evaluation: 'Metrics, errors, and final evidence',
  coverage: 'Check requirements and unavailable deliverables',
  code: 'Search notebook-linked implementation snippets',
  glossary: 'Find plain-language and technical definitions',
};

const keywords: Record<string, string> = {
  vae: 'variational autoencoder encoder decoder',
  kl: 'kullback leibler divergence loss beta',
  bce: 'binary cross entropy reconstruction loss',
  tensor: 'nhwc nchw channel batch image',
  cnn: 'convolution kernel stride padding feature map',
  accuracy: 'macro f1 precision recall confusion matrix',
  results: 'metrics experiments evaluation findings',
  code: 'python notebook cells implementation',
  images: 'dataset pixels rgb upload samples',
  latent: 'mu variance z embedding t-sne umap traversal interpolation',
};

export function CommandPalette() {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setHost(document.querySelector<HTMLElement>('.nav-actions'));
  }, []);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return navigation;
    const expanded = keywords[normalized] ?? normalized;
    const terms = expanded.split(/\\s+/).filter(Boolean);
    return navigation.filter((item) => {
      const searchable = [
        item.label,
        item.group,
        item.id.replaceAll('-', ' '),
        descriptions[item.id] ?? '',
        ...terms,
      ].join(' ').toLowerCase();
      return terms.every((term) => searchable.includes(term)) ||
        [item.label, item.group, item.id, descriptions[item.id] ?? ''].join(' ').toLowerCase().includes(normalized);
    });
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping = target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        Boolean(target?.isContentEditable);
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((current) => !current);
        setQuery('');
      } else if (event.key === '/' && !isTyping && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        setOpen(true);
        setQuery('');
      } else if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const close = () => {
    setOpen(false);
    setQuery('');
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' && results.length) {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % results.length);
    } else if (event.key === 'ArrowUp' && results.length) {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === 'Enter' && results[activeIndex]) {
      event.preventDefault();
      document.getElementById(`command-result-${results[activeIndex].id}`)?.click();
    }
  };

  return (
    <>
      {host && createPortal(
        <button className="command-launcher" type="button" onClick={() => { setOpen(true); setQuery(''); }} aria-label="Search sections" title="Search sections (Ctrl or Cmd + K)">
          <Search size={15} />
          <span>Search</span>
          <kbd><Command size={11} /> K</kbd>
        </button>,
        host,
      )}
      {open && (
        <div className="command-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
          <section className="command-dialog" role="dialog" aria-modal="true" aria-labelledby="command-title">
            <div className="command-topline">
              <div><span className="command-kicker">LATENT LAB NAVIGATION</span><h2 id="command-title">Where would you like to go?</h2></div>
              <button className="icon-btn" type="button" onClick={close} aria-label="Close search"><X size={17} /></button>
            </div>
            <div className="command-search">
              <Search size={18} aria-hidden="true" />
              <input ref={inputRef} type="search" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={handleInputKeyDown} placeholder="Search sections, topics, formulas, or labs…" aria-label="Search project sections" aria-controls="command-results" aria-activedescendant={results[activeIndex] ? `command-result-${results[activeIndex].id}` : undefined} />
              <kbd>ESC</kbd>
            </div>
            <div className="command-results-head"><span>{query ? `${results.length} matching sections` : 'ALL 20 SECTIONS'}</span><span>↑ ↓ to navigate · Enter to open</span></div>
            <div className="command-results" id="command-results" role="listbox" aria-label="Project sections">
              {results.map((item, index) => (
                <a id={`command-result-${item.id}`} key={item.id} role="option" aria-selected={activeIndex === index} className={`command-result ${activeIndex === index ? 'active' : ''}`} href={`#${item.id}`} onMouseEnter={() => setActiveIndex(index)} onClick={close}>
                  <span className="command-result-index">{String(navigation.findIndex((entry) => entry.id === item.id) + 1).padStart(2, '0')}</span>
                  <span className="command-result-copy"><strong>{item.label}</strong><small>{descriptions[item.id]}</small></span>
                  <span className="command-result-group">{item.group}</span>
                  <ArrowUpRight size={15} />
                </a>
              ))}
              {results.length === 0 && <div className="command-empty"><Search size={22} /><strong>No matching section</strong><span>Try “convolution”, “KL”, “classification”, or “dataset”.</span></div>}
            </div>
            <div className="command-footer"><span>Search all project sections in one place</span><span><kbd>CTRL</kbd> + <kbd>K</kbd> to reopen</span></div>
          </section>
        </div>
      )}
    </>
  );
}
