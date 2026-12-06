import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { CHAPTERS, SECTION_TO_CHAPTER, type ChapterId } from './data/chapters';
import { PreferencesProvider, usePreferences } from './context/PreferencesContext';
import { LightboxProvider } from './context/LightboxContext';
import { AppShell } from './components/layout/AppShell';
import { ChapterSidebar } from './components/layout/ChapterSidebar';
import { ChapterFooterNav } from './components/layout/ChapterFooterNav';
import { CommandPalette } from './components/layout/CommandPalette';
import { FigureLightbox } from './components/ui/FigureLightbox';
import { OverviewChapter } from './components/chapters/OverviewChapter';

const LabsChapter = lazy(() =>
  import('./components/chapters/LabsChapter').then((m) => ({ default: m.LabsChapter })),
);
const ModelChapter = lazy(() =>
  import('./components/chapters/ModelChapter').then((m) => ({ default: m.ModelChapter })),
);
const LatentChapter = lazy(() =>
  import('./components/chapters/LatentChapter').then((m) => ({ default: m.LatentChapter })),
);
const ClassificationChapter = lazy(() =>
  import('./components/chapters/ClassificationChapter').then((m) => ({ default: m.ClassificationChapter })),
);
const ReviewChapter = lazy(() =>
  import('./components/chapters/ReviewChapter').then((m) => ({ default: m.ReviewChapter })),
);
const NotebookChapter = lazy(() =>
  import('./components/chapters/NotebookChapter').then((m) => ({ default: m.NotebookChapter })),
);

function resolveInitialChapter(): ChapterId {
  const hash = window.location.hash.replace('#', '');
  if (hash && SECTION_TO_CHAPTER[hash]) return SECTION_TO_CHAPTER[hash];
  const asChapter = CHAPTERS.find((c) => c.id === hash);
  return asChapter ? asChapter.id : 'overview';
}

function StudioWorkspace() {
  const [activeChapter, setActiveChapter] = useState<ChapterId>(resolveInitialChapter);
  const [pendingSection, setPendingSection] = useState<string | null>(() => {
    const hash = window.location.hash.replace('#', '');
    return hash && SECTION_TO_CHAPTER[hash] ? hash : null;
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const { presenter, setPresenter } = usePreferences();

  const navigate = useCallback((chapter: ChapterId, sectionId?: string) => {
    setActiveChapter(chapter);
    if (sectionId) {
      window.history.replaceState(null, '', `#${sectionId}`);
      setPendingSection(sectionId);
    } else {
      window.history.replaceState(null, '', `#${chapter}`);
      setPendingSection(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const jumpInChapter = useCallback((sectionId: string) => {
    window.history.replaceState(null, '', `#${sectionId}`);
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!presenter) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        Boolean(target?.isContentEditable);
      if (typing || searchOpen) return;
      const idx = CHAPTERS.findIndex((c) => c.id === activeChapter);
      if (event.key === 'ArrowRight' && idx < CHAPTERS.length - 1) {
        event.preventDefault();
        navigate(CHAPTERS[idx + 1].id);
      } else if (event.key === 'ArrowLeft' && idx > 0) {
        event.preventDefault();
        navigate(CHAPTERS[idx - 1].id);
      } else if (event.key === 'Escape') {
        setPresenter(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [presenter, activeChapter, navigate, searchOpen, setPresenter]);

  useEffect(() => {
    if (!pendingSection) return;
    let attempts = 0;
    const tryScroll = () => {
      const target = document.getElementById(pendingSection);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        setPendingSection(null);
      } else if (attempts++ < 40) {
        window.setTimeout(tryScroll, 50);
      }
    };
    const timer = window.setTimeout(tryScroll, 40);
    return () => window.clearTimeout(timer);
  }, [activeChapter, pendingSection]);

  useEffect(() => {
    const onHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash && SECTION_TO_CHAPTER[hash]) {
        setActiveChapter(SECTION_TO_CHAPTER[hash]);
        setPendingSection(hash);
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <LightboxProvider>
      <AppShell
        activeChapter={activeChapter}
        onSelectChapter={navigate}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <CommandPalette
        open={searchOpen}
        onOpen={() => setSearchOpen(true)}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigate}
      />

      <FigureLightbox />

      <main id="studio-content" className="studio-main">
        <div className="container">
          <div className="workspace-grid">
            <ChapterSidebar
              activeChapter={activeChapter}
              onJumpSection={jumpInChapter}
              onOpenSearch={() => setSearchOpen(true)}
            />

            <div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeChapter}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  <Suspense
                    fallback={
                      <div className="card" style={{ padding: 48, textAlign: 'center' }}>
                        Loading chapter workspace…
                      </div>
                    }
                  >
                    {activeChapter === 'overview' && <OverviewChapter onNavigate={navigate} />}
                    {activeChapter === 'labs' && <LabsChapter />}
                    {activeChapter === 'model' && <ModelChapter onNavigate={navigate} />}
                    {activeChapter === 'latent' && <LatentChapter />}
                    {activeChapter === 'classification' && <ClassificationChapter />}
                    {activeChapter === 'review' && <ReviewChapter onNavigate={navigate} />}
                    {activeChapter === 'notebook' && <NotebookChapter />}
                  </Suspense>
                </motion.div>
              </AnimatePresence>

              <ChapterFooterNav activeChapter={activeChapter} onSelectChapter={navigate} />
            </div>
          </div>
        </div>
      </main>
    </LightboxProvider>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PreferencesProvider>
        <StudioWorkspace />
      </PreferencesProvider>
    </MotionConfig>
  );
}
