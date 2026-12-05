import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Search, Sliders, X } from 'lucide-react';
import { CHAPTERS, type ChapterId } from '../../data/chapters';
import { glossary } from '../../data/project';
import { usePreferences } from '../../context/PreferencesContext';

interface PaletteItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  keywords: string;
  action: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onOpen,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  onOpen: () => void;
  onNavigate: (chapter: ChapterId, sectionId?: string) => void;
}) {
  const { theme, toggleTheme, setScale, presenter, togglePresenter } = usePreferences();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        Boolean(target?.isContentEditable);

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (open) onClose();
        else {
          setQuery('');
          onOpen();
        }
      } else if (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        setQuery('');
        onOpen();
      } else if (event.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onOpen, onClose]);

  useEffect(() => {
    if (open) {
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const sectionItems: PaletteItem[] = CHAPTERS.flatMap((chapter) =>
      chapter.sections.map((section) => ({
        id: `sec-${section.id}`,
        title: `${section.number} · ${section.label}`,
        subtitle: section.description,
        badge: chapter.shortTitle,
        keywords: `${chapter.title} ${section.label} ${section.description} ${section.keywords.join(' ')}`,
        action: () => {
          onNavigate(chapter.id, section.id);
          onClose();
        },
      })),
    );

    const actionItems: PaletteItem[] = [
      {
        id: 'act-presenter',
        title: presenter ? 'Exit Oral Defense Presenter Mode' : 'Enter Oral Defense Presenter Mode',
        subtitle: 'Hide sidebar, enlarge reading scale, and navigate chapters with ← / → keys',
        badge: 'Action',
        keywords: 'presenter defense oral presentation slide fullscreen',
        action: () => {
          togglePresenter();
          onClose();
        },
      },
      {
        id: 'act-theme',
        title: `Switch to ${theme === 'dark' ? 'Light Paper' : 'Dark Studio'} Theme`,
        subtitle: 'Toggle high-contrast color theme immediately',
        badge: 'Action',
        keywords: 'theme dark light color contrast mode',
        action: () => {
          toggleTheme();
          onClose();
        },
      },
      {
        id: 'act-scale-lg',
        title: 'Text Size: Large (19.8px)',
        subtitle: 'Increase global reading font size across all chapters and charts',
        badge: 'Display',
        keywords: 'font size large readable zoom text',
        action: () => {
          setScale('large');
          onClose();
        },
      },
      {
        id: 'act-scale-xl',
        title: 'Text Size: Extra Large (21.6px)',
        subtitle: 'Maximum reading comfort scale across the studio',
        badge: 'Display',
        keywords: 'font size xlarge big readable zoom text',
        action: () => {
          setScale('xlarge');
          onClose();
        },
      },
    ];

    const glossaryItems: PaletteItem[] = glossary.slice(0, 20).map((entry) => ({
      id: `term-${entry.term}`,
      title: `Glossary: ${entry.term}`,
      subtitle: entry.simple,
      badge: 'Term',
      keywords: `${entry.term} ${entry.simple} ${entry.technical}`,
      action: () => {
        onNavigate('review', 'glossary');
        onClose();
      },
    }));

    return [...sectionItems, ...actionItems, ...glossaryItems];
  }, [theme, toggleTheme, setScale, presenter, togglePresenter, onNavigate, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 14);
    const terms = q.split(/\s+/);
    return items.filter((item) => {
      const hay = `${item.title} ${item.subtitle} ${item.badge} ${item.keywords}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="command-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="command-dialog" role="dialog" aria-modal="true" aria-label="Quick search and actions">
        <div className="command-search-row">
          <Search size={20} className="accent" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown' && filtered.length) {
                event.preventDefault();
                setActiveIndex((i) => (i + 1) % filtered.length);
              } else if (event.key === 'ArrowUp' && filtered.length) {
                event.preventDefault();
                setActiveIndex((i) => (i - 1 + filtered.length) % filtered.length);
              } else if (event.key === 'Enter' && filtered[activeIndex]) {
                event.preventDefault();
                filtered[activeIndex].action();
              }
            }}
            placeholder="Jump to chapter, lab, metric, glossary term, or theme…"
            aria-label="Search sections and actions"
          />
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close search">
            <X size={18} />
          </button>
        </div>

        <div className="command-list" role="listbox">
          {filtered.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="option"
              aria-selected={activeIndex === idx}
              className={`command-item ${activeIndex === idx ? 'active' : ''}`}
              onMouseEnter={() => setActiveIndex(idx)}
              onClick={item.action}
            >
              <div>
                <div className="command-item-title">{item.title}</div>
                <div className="command-item-sub">{item.subtitle}</div>
              </div>
              <div className="row-wrap" style={{ flex: '0 0 auto' }}>
                <span className="evidence-badge info">{item.badge}</span>
                {item.badge === 'Action' || item.badge === 'Display' ? (
                  <Sliders size={16} className="muted" />
                ) : (
                  <ArrowUpRight size={16} className="muted" />
                )}
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <div style={{ padding: 36, textAlign: 'center' }} className="muted">
              No matching sections or commands for “{query}”.
            </div>
          )}
        </div>

        <div className="command-footer">
          <span>↑ ↓ to navigate · Enter to open · Esc to close</span>
          <span>Shortcut: Ctrl+K or /</span>
        </div>
      </div>
    </div>
  );
}
