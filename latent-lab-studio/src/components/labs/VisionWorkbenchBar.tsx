import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { CLASS_NAMES, SAMPLE_IMAGES } from '../../data/project';
import { useImageLab } from '../../context/ImageLabProvider';
import { assetUrl } from '../../utils/assets';
import { Callout, EvidenceBadge } from '../ui/primitives';

export function VisionWorkbenchBar() {
  const lab = useImageLab();
  const [classFilter, setClassFilter] = useState('all');
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const samples = SAMPLE_IMAGES.filter((item) => classFilter === 'all' || item.class === classFilter);

  return (
    <div className="stack-md">
      <div
        className="workbench-bar"
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const file = event.dataTransfer.files[0];
          if (file) lab.loadFile(file);
        }}
        style={dragging ? { borderColor: 'var(--accent)', background: 'var(--accent-soft)' } : undefined}
      >
        <div className="stack-md" style={{ gap: 6 }}>
          <div className="row-wrap">
            <EvidenceBadge kind="simulation">Shared Browser Workbench</EvidenceBadge>
            <span className="caption">
              Active image: <strong>{lab.name}</strong> ({lab.width || '—'} × {lab.height || '—'})
            </span>
          </div>
          <p className="small">
            Selecting a sample or uploading a local image updates all three labs below simultaneously. Files never leave
            this browser tab.
          </p>
        </div>

        <div className="row-wrap">
          <select
            aria-label="Filter notebook samples by class"
            className="select"
            style={{ width: 'auto', minWidth: 170 }}
            value={classFilter}
            onChange={(event) => setClassFilter(event.target.value)}
          >
            <option value="all">All sample classes</option>
            {CLASS_NAMES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          <button type="button" className="btn primary" onClick={() => fileRef.current?.click()}>
            <Upload size={17} />
            <span>Upload Local Image</span>
          </button>

          <input
            ref={fileRef}
            className="sr-only"
            type="file"
            accept="image/*"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) lab.loadFile(file);
              event.target.value = '';
            }}
          />
        </div>
      </div>

      <div className="sample-strip" role="listbox" aria-label="Notebook sample images">
        {samples.map((sample) => (
          <button
            key={sample.src}
            type="button"
            role="option"
            aria-selected={lab.src === sample.src}
            className={`sample-chip ${lab.src === sample.src ? 'active' : ''}`}
            onClick={() => lab.selectSample(sample.src, sample.name)}
          >
            <img src={assetUrl(sample.src)} alt={`${sample.class} sample`} loading="lazy" />
            <span>{sample.name.replace('.webp', '')}</span>
          </button>
        ))}
      </div>

      {lab.error && (
        <Callout variant="danger" title="Image error">
          {lab.error}
        </Callout>
      )}
    </div>
  );
}
