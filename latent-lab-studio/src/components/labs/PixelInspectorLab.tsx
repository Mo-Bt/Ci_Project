import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Crosshair, Layers, Scan } from 'lucide-react';
import { useImageLab } from '../../context/ImageLabProvider';
import { Callout, RangeField, Segmented, Tabs } from '../ui/primitives';

const CHANNEL_COLORS = ['#fb7185', '#34d399', '#38bdf8'];

export function PixelInspectorLab() {
  const lab = useImageLab();
  const [channel, setChannel] = useState<'rgb' | 'r' | 'g' | 'b' | 'gray'>('rgb');
  const [position, setPosition] = useState({ x: 32, y: 32 });
  const [zoom, setZoom] = useState(6);
  const [tab, setTab] = useState<'patch' | 'tensor'>('patch');

  const rgb = useCallback(() => {
    const data = lab.resizedData;
    if (!data) return null;
    const offset = (position.y * 64 + position.x) * 4;
    return [data[offset], data[offset + 1], data[offset + 2]];
  }, [lab.resizedData, position]);

  const currentRgb = rgb();

  const pick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setPosition({
      x: Math.max(0, Math.min(63, Math.floor(((event.clientX - rect.left) / rect.width) * 64))),
      y: Math.max(0, Math.min(63, Math.floor(((event.clientY - rect.top) / rect.height) * 64))),
    });
  };

  return (
    <div className="pixel-lab-grid">
      <div className="card stack-md">
        <div className="card-header">
          <div>
            <h3>64 × 64 Interactive Pixel Loupe</h3>
            <p className="small">Click anywhere on the resampled canvas to inspect channel values.</p>
          </div>
          <Crosshair size={20} className="accent" />
        </div>

        <Segmented
          label="Display channel"
          value={channel}
          onChange={setChannel}
          options={[
            { value: 'rgb', label: 'RGB' },
            { value: 'r', label: 'Red' },
            { value: 'g', label: 'Green' },
            { value: 'b', label: 'Blue' },
            { value: 'gray', label: 'Grayscale' },
          ]}
        />

        <div style={{ display: 'flex', justifyContent: 'center', paddingBlock: 8 }}>
          {lab.resizedData ? (
            <PixelCanvas
              data={lab.resizedData}
              channel={channel}
              position={position}
              onPick={pick}
              zoom={zoom}
            />
          ) : (
            <div className="card" style={{ padding: 40, textAlign: 'center' }}>
              {lab.loading ? 'Decoding image…' : 'Select or upload an image above.'}
            </div>
          )}
        </div>

        <div className="row-wrap" style={{ justifyContent: 'center' }}>
          <span className="evidence-badge info">
            <Scan size={14} />
            <span className="mono">
              x = {position.x}, y = {position.y}
            </span>
          </span>
          <span className="caption">Resampled 64 × 64 canvas</span>
        </div>

        <div className="grid-3">
          {['Red (R)', 'Green (G)', 'Blue (B)'].map((label, idx) => {
            const val = currentRgb?.[idx] ?? 0;
            return (
              <div key={label} className="card" style={{ padding: 14 }}>
                <span className="field-label">{label}</span>
                <strong className="mono" style={{ fontSize: '1.35rem', color: CHANNEL_COLORS[idx] }}>
                  {currentRgb ? val : '—'}
                </strong>
                <div
                  style={{
                    height: 6,
                    borderRadius: 4,
                    background: 'var(--bg-elevated)',
                    marginTop: 8,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={
                      {
                        width: `${(val / 255) * 100}%`,
                        height: '100%',
                        background: CHANNEL_COLORS[idx],
                      } as CSSProperties
                    }
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="card" style={{ padding: 14, background: 'var(--bg-elevated)' }}>
          <div className="mono small" style={{ color: 'var(--accent)' }}>
            pixel / 255 = [{currentRgb ? currentRgb.map((v) => (v / 255).toFixed(3)).join(', ') : '—'}]
          </div>
          <p className="caption" style={{ marginTop: 4 }}>
            Notebook preprocessing divides by 255 only; mean/std ImageNet normalization is not applied to VAE inputs.
          </p>
        </div>
      </div>

      <div className="card stack-md">
        <div className="card-header">
          <div>
            <h3>Neighborhood & Tensor Inspector</h3>
            <p className="small">7 × 7 local patch and memory layout.</p>
          </div>
          <Layers size={20} className="violet" />
        </div>

        <Tabs
          label="Inspector view"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'patch', label: '7×7 Pixel Patch' },
            { value: 'tensor', label: 'Tensor Memory View' },
          ]}
        />

        {tab === 'patch' ? (
          <div className="stack-md" style={{ alignItems: 'center' }}>
            <PixelPatch data={lab.resizedData} position={position} />
            <p className="caption">7 × 7 neighborhood centered at ({position.x}, {position.y})</p>
          </div>
        ) : (
          <TensorMemoryView />
        )}

        <RangeField
          label="Canvas display zoom"
          value={zoom}
          min={4}
          max={8}
          step={1}
          onChange={setZoom}
          format={(v) => `${v}× (${v * 64}px)`}
        />

        <div className="grid-2">
          <div className="card" style={{ padding: 14, background: 'var(--bg-elevated)' }}>
            <span className="field-label">NHWC Pixel</span>
            <code className="mono">
              [{currentRgb ? currentRgb.map((v) => String(v).padStart(3)).join(', ') : '—'}]
            </code>
          </div>
          <div className="card" style={{ padding: 14, background: 'var(--bg-elevated)' }}>
            <span className="field-label">NCHW Planes</span>
            <code className="mono">
              [{currentRgb?.[0] ?? '—'}] [{currentRgb?.[1] ?? '—'}] [{currentRgb?.[2] ?? '—'}]
            </code>
          </div>
        </div>

        <Callout variant="info" title="Memory layout note">
          {lab.provenance}
        </Callout>
      </div>
    </div>
  );
}

function PixelCanvas({
  data,
  channel,
  position,
  onPick,
  zoom,
}: {
  data: Uint8ClampedArray;
  channel: 'rgb' | 'r' | 'g' | 'b' | 'gray';
  position: { x: number; y: number };
  onPick: (event: React.MouseEvent<HTMLCanvasElement>) => void;
  zoom: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const img = new ImageData(64, 64);
    for (let i = 0; i < data.length; i += 4) {
      let [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      if (channel === 'r') {
        g = 0;
        b = 0;
      } else if (channel === 'g') {
        r = 0;
        b = 0;
      } else if (channel === 'b') {
        r = 0;
        g = 0;
      } else if (channel === 'gray') {
        const lum = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
        r = lum;
        g = lum;
        b = lum;
      }
      img.data[i] = r;
      img.data[i + 1] = g;
      img.data[i + 2] = b;
      img.data[i + 3] = 255;
    }
    canvas.getContext('2d')?.putImageData(img, 0, 0);
  }, [data, channel]);

  return (
    <div className="canvas-frame">
      <canvas
        ref={canvasRef}
        width={64}
        height={64}
        onClick={onPick}
        aria-label="64 by 64 resampled image. Click to inspect pixel coordinates."
        style={{ width: `${64 * zoom}px`, maxWidth: '100%', height: 'auto', aspectRatio: '1' }}
      />
      <div
        className="canvas-crosshair"
        style={{
          left: `${((position.x + 0.5) / 64) * 100}%`,
          top: `${((position.y + 0.5) / 64) * 100}%`,
        }}
      />
    </div>
  );
}

function PixelPatch({ data, position }: { data: Uint8ClampedArray | null; position: { x: number; y: number } }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, 196, 196);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const x = Math.max(0, Math.min(63, position.x + dx));
        const y = Math.max(0, Math.min(63, position.y + dy));
        const off = (y * 64 + x) * 4;
        ctx.fillStyle = `rgb(${data[off]},${data[off + 1]},${data[off + 2]})`;
        ctx.fillRect((dx + 3) * 28, (dy + 3) * 28, 28, 28);
        ctx.strokeStyle = dx === 0 && dy === 0 ? '#ffffff' : 'rgba(255,255,255,0.22)';
        ctx.lineWidth = dx === 0 && dy === 0 ? 3 : 1;
        ctx.strokeRect((dx + 3) * 28, (dy + 3) * 28, 28, 28);
      }
    }
  }, [data, position]);

  return (
    <canvas
      ref={canvasRef}
      width={196}
      height={196}
      style={{ borderRadius: 12, border: '1px solid var(--border-strong)' }}
      aria-label="7 by 7 pixel neighborhood"
    />
  );
}

function TensorMemoryView() {
  const { layout, batchSize, modelData } = useImageLab();
  const sampleIndices = useMemo(() => {
    const list: number[] = [];
    for (let i = 0; i < 10; i++) list.push((i * 397) % 4096);
    return list;
  }, []);

  return (
    <div className="stack-md">
      <div className="card" style={{ padding: 14, background: 'var(--bg-elevated)', textAlign: 'center' }}>
        <span className="field-label">Active Tensor Shape</span>
        <strong className="mono accent" style={{ fontSize: '1.25rem' }}>
          {layout === 'NCHW' ? `[${batchSize}, 3, 64, 64]` : `[${batchSize}, 64, 64, 3]`}
        </strong>
      </div>

      <div className="stack-md" style={{ gap: 10 }}>
        {['R', 'G', 'B'].map((ch, cIdx) => (
          <div key={ch} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <strong className="mono" style={{ width: 24, color: CHANNEL_COLORS[cIdx] }}>
              {ch}
            </strong>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 4, flex: 1 }}>
              {sampleIndices.map((px) => {
                const val = modelData
                  ? modelData[layout === 'NCHW' ? cIdx * 4096 + px : px * 3 + cIdx]
                  : 0;
                return (
                  <div
                    key={px}
                    title={`pixel ${px}: ${val.toFixed(4)}`}
                    style={{
                      height: 24,
                      borderRadius: 4,
                      background: CHANNEL_COLORS[cIdx],
                      opacity: 0.15 + val * 0.85,
                    }}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <p className="caption">
        Memory order: <code>{layout === 'NCHW' ? 'batch → channel → row → col' : 'batch → row → col → channel'}</code>
      </p>
    </div>
  );
}
