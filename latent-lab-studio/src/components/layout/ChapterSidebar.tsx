import { useEffect, useState } from 'react';
import { Moon, Search, Sun } from 'lucide-react';
import { CHAPTERS, type ChapterId } from '../../data/chapters';
import { usePreferences } from '../../context/PreferencesContext';

export function ChapterSidebar({
  activeChapter,
  onJumpSection,
  onOpenSearch,
}: {
  activeChapter: ChapterId;
  onJumpSection: (sectionId: string) => void;
  onOpenSearch: () => void;
}) {
  const chapter = CHAPTERS.find((c) => c.id === activeChapter)!;
  const { theme, toggleTheme } = usePreferences();
  const [activeSection, setActiveSection] = useState(chapter.sections[0]?.id ?? '');

  useEffect(() => {
    setActiveSection(chapter.sections[0]?.id ?? '');
    const onScroll = () => {
      let current = chapter.sections[0]?.id ?? '';
      for (const sec of chapter.sections) {
        const el = document.getElementById(sec.id);
        if (el && el.getBoundingClientRect().top <= 180) current = sec.id;
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [chapter]);

  return (
    <aside className="chapter-sidebar" aria-label="On this chapter">
      <div className="sidebar-chapter-label">CHAPTER {chapter.index}</div>
      <div className="sidebar-chapter-title">{chapter.title}</div>
      <p className="sidebar-chapter-desc">{chapter.description}</p>

      <nav className="sidebar-nav" aria-label="Chapter sections">
        {chapter.sections.map((section) => (
          <button
            key={section.id}
            type="button"
            className={`sidebar-link ${activeSection === section.id ? 'active' : ''}`}
            style={{ border: 0, width: '100%', textAlign: 'left', background: activeSection === section.id ? undefined : 'transparent' }}
            onClick={() => onJumpSection(section.id)}
          >
            <span className="sidebar-link-num">{section.number}</span>
            <span>{section.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-quick-actions">
        <button type="button" className="btn sm" onClick={onOpenSearch}>
          <Search size={15} />
          <span>Jump anywhere (Ctrl+K)</span>
        </button>
        <button type="button" className="btn sm ghost" onClick={toggleTheme}>
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          <span>{theme === 'dark' ? 'Light Paper Theme' : 'Dark Studio Theme'}</span>
        </button>
      </div>
    </aside>
  );
}
