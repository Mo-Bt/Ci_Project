import { ArrowRight } from 'lucide-react';
import { useImageLab } from '../../context/ImageLabProvider';
import { EvidenceBadge, Segmented } from '../ui/primitives';

function formatBytes(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

export function PreprocessingLab() {
  const lab = useImageLab();

  const steps = [
    { num: '01', title: 'Decode', code: `${lab.width || '—'} × ${lab.height || '—'} × 3`, note: 'uint8 source' },
    { num: '02', title: 'Resize', code: '64 × 64 × 3', note: 'Resize((64, 64))' },
    { num: '03', title: 'Flip Aug.', code: lab.flip ? 'Flipped' : 'Unchanged', note: 'Train p = 0.5' },
    { num: '04', title: 'ToTensor', code: 'float32 / 255', note: 'NHWC → NCHW' },
    {
      num: '05',
      title: 'Model Tensor',
      code: lab.layout === 'NCHW' ? `[${lab.batchSize}, 3, 64, 64]` : `[${lab.batchSize}, 64, 64, 3]`,
      note: 'Range [0.0, 1.0]',
    },
  ];

  return (
    <div className="card card-elevated stack-md">
      <div className="spread">
        <div>
          <h3>Notebook Preprocessing Pipeline</h3>
          <p className="small">
            Deliberately minimal transform: resize to 64×64, optional training flip, and /255 scaling.
          </p>
        </div>
        <EvidenceBadge kind="simulation">Educational reimplementation</EvidenceBadge>
      </div>

      <div className="row-wrap" style={{ alignItems: 'stretch' }}>
        {steps.map((step, index) => (
          <div key={step.num} style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '1 1 160px' }}>
            <div
              className="card"
              style={{
                flex: 1,
                padding: 16,
                background: index === 4 ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                borderColor: index === 4 ? 'var(--border-accent)' : 'var(--border)',
              }}
            >
              <span className="caption mono accent">{step.num}</span>
              <strong style={{ display: 'block', marginTop: 2 }}>{step.title}</strong>
              <code className="mono" style={{ display: 'inline-block', marginTop: 6 }}>
                {step.code}
              </code>
              <span className="caption" style={{ display: 'block', marginTop: 4 }}>
                {step.note}
              </span>
            </div>
            {index < steps.length - 1 && <ArrowRight size={18} className="muted" />}
          </div>
        ))}
      </div>

      <div className="row-wrap" style={{ justifyContent: 'space-between', paddingTop: 8 }}>
        <label className="toggle-label">
          <input
            type="checkbox"
            checked={lab.flip}
            onChange={(event) => lab.setFlip(event.target.checked)}
          />
          <span>Preview horizontal flip</span>
        </label>

        <Segmented
          label="Tensor layout"
          value={lab.layout}
          onChange={lab.setLayout}
          options={[
            { value: 'NCHW', label: 'NCHW (PyTorch actual)' },
            { value: 'NHWC', label: 'NHWC (Compare)' },
          ]}
        />

        <label className="toggle-label">
          <span>Batch size</span>
          <input
            type="number"
            className="input-field"
            style={{ width: 90, minHeight: 40 }}
            min={1}
            max={16}
            value={lab.batchSize}
            onChange={(event) =>
              lab.setBatchSize(Math.max(1, Math.min(16, Number(event.target.value) || 1)))
            }
          />
        </label>
      </div>

      <div className="grid-4">
        <div className="card" style={{ padding: 14 }}>
          <span className="field-label">Dtype</span>
          <strong className="mono">float32</strong>
        </div>
        <div className="card" style={{ padding: 14 }}>
          <span className="field-label">Shape ({lab.layout})</span>
          <strong className="mono">
            {lab.layout === 'NCHW' ? `[${lab.batchSize}, 3, 64, 64]` : `[${lab.batchSize}, 64, 64, 3]`}
          </strong>
        </div>
        <div className="card" style={{ padding: 14 }}>
          <span className="field-label">Tensor Memory</span>
          <strong className="mono">{formatBytes(12 * 64 * 64 * lab.batchSize)}</strong>
        </div>
        <div className="card" style={{ padding: 14 }}>
          <span className="field-label">Value Bounds</span>
          <strong className="mono">[0.000, 1.000]</strong>
        </div>
      </div>
    </div>
  );
}
