import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BrainCircuit, Command, Menu, Moon, Presentation, Search, Sun, X } from 'lucide-react';
import { CHAPTERS, type ChapterId } from '../../data/chapters';
import { usePreferences, type TextScale } from '../../context/PreferencesContext';

const SCALES: { value: TextScale; label: string; title: string }[] = [
  { value: 'standard', label: 'A', title: 'Standard readable text (18px)' },
  { value: 'large', label: 'A+', title: 'Large text (19.8px)' },
  { value: 'xlarge', label: 'A++', title: 'Extra large text (21.6px)' },
];

export function AppShell({
  activeChapter,
  onSelectChapter,
  onOpenSearch,
}: {
  activeChapter: ChapterId;
  onSelectChapter: (chapter: ChapterId, sectionId?: string) => void;
  onOpenSearch: () => void;
}) {
  const { theme, toggleTheme, scale, setScale, presenter, togglePresenter, setPresenter } = usePreferences();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeChapter]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  return (
    <>
      <a className="skip-link" href="#studio-content">
        Skip to content
      </a>

      <header className={`topbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container topbar-inner">
          <button
            type="button"
            className="brand"
            style={{ border: 0, background: 'transparent', padding: 0, textAlign: 'left' }}
            onClick={() => onSelectChapter('overview', 'overview')}
            aria-label="Latent Lab Studio home"
          >
            <span className="brand-mark">
              <BrainCircuit size={21} />
            </span>
            <span className="brand-text">
              <span className="brand-name">
                Latent<span>Lab</span> Studio
              </span>
              <span className="brand-sub">CSE473 · Ain Shams Univ · Milestone 1</span>
            </span>
          </button>

          <nav className="chapter-tabs" aria-label="Research chapters">
            {CHAPTERS.map((chapter) => {
              const isActive = chapter.id === activeChapter;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  className={`chapter-tab ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onSelectChapter(chapter.id)}
                >
                  {isActive && (
                    <motion.span
                      layoutId="chapter-active-pill"
                      className="chapter-tab-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="chapter-tab-num">{chapter.index}</span>
                  <span>{chapter.shortTitle}</span>
                </button>
              );
            })}
          </nav>

          <div className="topbar-actions">
            <div className="scale-switcher" role="group" aria-label="Text size">
              {SCALES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={`scale-btn ${scale === item.value ? 'active' : ''}`}
                  aria-pressed={scale === item.value}
                  title={item.title}
                  onClick={() => setScale(item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              className={`btn sm present-btn ${presenter ? 'primary' : ''}`}
              onClick={togglePresenter}
              aria-pressed={presenter}
              title="Toggle Oral Defense Presenter Mode (Arrow keys navigate chapters)"
            >
              <Presentation size={18} />
              <span className="present-btn-label">{presenter ? 'Presenting' : 'Present'}</span>
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </button>

            <button
              type="button"
              className="search-trigger"
              onClick={onOpenSearch}
              aria-label="Open quick search"
              title="Search chapters, sections, glossary & actions (Ctrl+K)"
            >
              <Search size={17} />
              <span>Search</span>
              <kbd>
                <Command size={12} />K
              </kbd>
            </button>

            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              aria-label={mobileOpen ? 'Close navigation drawer' : 'Open navigation drawer'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <div className="scroll-progress-bar" style={{ width: `${progress * 100}%` }} />
      </header>

      {presenter && (() => {
        const idx = CHAPTERS.findIndex((c) => c.id === activeChapter);
        const prev = idx > 0 ? CHAPTERS[idx - 1] : null;
        const next = idx < CHAPTERS.length - 1 ? CHAPTERS[idx + 1] : null;
        return (
          <div className="presenter-bar" role="region" aria-label="Presenter controls">
            <span className="mono caption" style={{ color: 'var(--accent)', fontWeight: 700 }}>
              CH {String(idx + 1).padStart(2, '0')} / {String(CHAPTERS.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              className="btn sm"
              disabled={!prev}
              onClick={() => prev && onSelectChapter(prev.id)}
              aria-label="Previous chapter"
            >
              <ArrowLeft size={16} />
              <span>Prev</span>
            </button>
            <button
              type="button"
              className="btn sm"
              disabled={!next}
              onClick={() => next && onSelectChapter(next.id)}
              aria-label="Next chapter"
            >
              <span>Next</span>
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="btn sm ghost"
              onClick={() => setPresenter(false)}
              title="Exit Presenter Mode (Esc)"
            >
              <X size={16} />
              <span>Exit</span>
            </button>
          </div>
        );
      })()}

      {mobileOpen && (
        <div
          className="mobile-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Chapters and settings"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setMobileOpen(false);
          }}
        >
          <div className="mobile-drawer">
            <div className="spread">
              <div>
                <div className="sidebar-chapter-label">WORKSPACE</div>
                <h3>Chapters & Display</h3>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setMobileOpen(false)}
                aria-label="Close drawer"
              >
                <X size={19} />
              </button>
            </div>

            <div className="mobile-chapter-list">
              {CHAPTERS.map((chapter) => (
                <button
                  key={chapter.id}
                  type="button"
                  className={`mobile-chapter-item ${chapter.id === activeChapter ? 'active' : ''}`}
                  onClick={() => {
                    onSelectChapter(chapter.id);
                    setMobileOpen(false);
                  }}
                >
                  <span>
                    <span className="mono accent" style={{ marginRight: 10 }}>
                      {chapter.index}
                    </span>
                    {chapter.title}
                  </span>
                  <span className="caption">{chapter.sections.length} sections</span>
                </button>
              ))}
            </div>

            <div className="card" style={{ padding: 16 }}>
              <span className="field-label">Reading text size</span>
              <div className="row-wrap">
                {SCALES.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    className={`btn sm ${scale === item.value ? 'primary' : ''}`}
                    onClick={() => setScale(item.value)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
