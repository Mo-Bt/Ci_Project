import { useEffect, useState } from 'react';
import { X, ZoomIn, ZoomOut } from 'lucide-react';
import { useLightbox } from '../../context/LightboxContext';

export function FigureLightbox() {
  const { active, closeLightbox } = useLightbox();
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    setZoom(1);
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeLightbox();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, closeLightbox]);

  if (!active) return null;

  return (
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={active.alt}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeLightbox();
      }}
    >
      <div className="lightbox-bar">
        <div>
          <strong style={{ fontSize: '1.05rem' }}>{active.alt}</strong>
          {active.caption && (
            <p style={{ color: '#cbd5e1', fontSize: '0.9rem', marginTop: 2 }}>{active.caption}</p>
          )}
        </div>
        <div className="row-wrap">
          <button
            type="button"
            className="btn sm"
            onClick={() => setZoom((z) => Math.max(0.75, z - 0.25))}
            aria-label="Zoom out"
          >
            <ZoomOut size={16} />
            <span>{Math.round(zoom * 100)}%</span>
          </button>
          <button
            type="button"
            className="btn sm"
            onClick={() => setZoom((z) => Math.min(2.5, z + 0.25))}
            aria-label="Zoom in"
          >
            <ZoomIn size={16} />
          </button>
          <button
            type="button"
            className="btn sm primary"
            onClick={closeLightbox}
            aria-label="Close figure viewer"
          >
            <X size={16} />
            <span>Close</span>
          </button>
        </div>
      </div>
      <div className="lightbox-stage">
        <img
          src={active.src}
          alt={active.alt}
          style={{ transform: `scale(${zoom})`, maxHeight: '80vh', maxWidth: '92vw' }}
        />
      </div>
    </div>
  );
}
