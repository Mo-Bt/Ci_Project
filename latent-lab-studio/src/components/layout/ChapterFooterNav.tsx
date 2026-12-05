import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import { CHAPTERS, type ChapterId } from '../../data/chapters';
import { EvidenceBadge } from '../ui/primitives';

export function ChapterFooterNav({
  activeChapter,
  onSelectChapter,
}: {
  activeChapter: ChapterId;
  onSelectChapter: (chapter: ChapterId, sectionId?: string) => void;
}) {
  const index = CHAPTERS.findIndex((c) => c.id === activeChapter);
  const prev = index > 0 ? CHAPTERS[index - 1] : null;
  const next = index < CHAPTERS.length - 1 ? CHAPTERS[index + 1] : null;

  return (
    <>
      <nav className="chapter-footer-nav" aria-label="Chapter navigation">
        {prev ? (
          <button
            type="button"
            className="chapter-nav-card"
            onClick={() => onSelectChapter(prev.id)}
          >
            <ArrowLeft size={22} className="accent" />
            <div className="chapter-nav-meta">
              <span>Previous · Chapter {prev.index}</span>
              <strong>{prev.title}</strong>
            </div>
          </button>
        ) : (
          <div />
        )}

        {next ? (
          <button
            type="button"
            className="chapter-nav-card next"
            onClick={() => onSelectChapter(next.id)}
          >
            <div className="chapter-nav-meta">
              <span>Next · Chapter {next.index}</span>
              <strong>{next.title}</strong>
            </div>
            <ArrowRight size={22} className="accent" />
          </button>
        ) : (
          <button
            type="button"
            className="chapter-nav-card next"
            onClick={() => onSelectChapter('overview', 'overview')}
          >
            <div className="chapter-nav-meta">
              <span>Back to Start</span>
              <strong>{CHAPTERS[0].title}</strong>
            </div>
            <ArrowRight size={22} className="accent" />
          </button>
        )}
      </nav>

      <footer className="studio-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="row-wrap">
                <span className="brand-mark">
                  <BookOpen size={19} />
                </span>
                <span className="brand-name">
                  Latent<span>Lab</span> Studio
                </span>
              </div>
              <p className="muted" style={{ maxWidth: 460, marginTop: 12 }}>
                An evidence-grounded scientific companion to Computational Intelligence Milestone 1 — exploring
                unsupervised VAE representations vs supervised learning on a 10-class ImageNet subset.
              </p>
            </div>
            <div className="row-wrap">
              <EvidenceBadge kind="actual">Notebook-backed</EvidenceBadge>
              <EvidenceBadge kind="simulation">Browser labs</EvidenceBadge>
              <EvidenceBadge kind="missing">Limits disclosed</EvidenceBadge>
            </div>
          </div>
          <div className="footer-meta">
            <span>Ain Shams University · Faculty of Engineering · Mechatronics · CSE473 (Fall 2026)</span>
            <span>Source: <code>Copy_of_CI_Project.ipynb</code> & <code>CI_Project_(2).ipynb</code> · 6 VAE runs · 13,318 images</span>
          </div>
        </div>
      </footer>
    </>
  );
}
