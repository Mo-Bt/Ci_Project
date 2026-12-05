import { useMemo, useState } from 'react';
import { convolution2d, outputSize } from '../../utils/science';
import { useImageLab } from '../../context/ImageLabProvider';
import { usePlayback } from '../../hooks/usePlayback';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { Callout, CodeBlock, EvidenceBadge, PlaybackControls, RangeField, Segmented } from '../ui/primitives';

interface KernelPreset {
  name: string;
  note: string;
  weights: number[];
}

const PRESETS: KernelPreset[] = [
  { name: 'Identity', note: 'Passes the center pixel untouched.', weights: [0, 0, 0, 0, 1, 0, 0, 0, 0] },
  { name: 'Edge (Laplacian)', note: 'Highlights local intensity discontinuities.', weights: [0, -1, 0, -1, 4, -1, 0, -1, 0] },
  { name: 'Sharpen', note: 'Amplifies high-frequency detail.', weights: [0, -1, 0, -1, 5, -1, 0, -1, 0] },
  { name: 'Box Blur', note: 'Averages every pixel in a 3×3 window.', weights: Array(9).fill(1 / 9) },
  { name: 'Gaussian Smooth', note: 'Weighted spatial smoothing kernel.', weights: [1 / 16, 2 / 16, 1 / 16, 2 / 16, 4 / 16, 2 / 16, 1 / 16, 2 / 16, 1 / 16] },
  { name: 'Vertical Sobel', note: 'Detects horizontal gradient transitions.', weights: [1, 0, -1, 2, 0, -2, 1, 0, -1] },
];

export function ConvolutionLab() {
  const { resizedData } = useImageLab();
  const [preset, setPreset] = useState(1);
  const [weights, setWeights] = useState<number[]>(PRESETS[1].weights);
  const [stride, setStride] = useState(1);
  const [padding, setPadding] = useState(1);
  const [inputSize, setInputSize] = useState(8);
  const [kernelSize, setKernelSize] = useState(3);
  const [channel, setChannel] = useState<'r' | 'g' | 'b' | 'gray'>('r');
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [showBias, setShowBias] = useState(false);
  const [bias, setBias] = useState(0);

  const reducedMotion = useReducedMotion();
  const playback = usePlayback({ interval: reducedMotion ? 900 : 520 });

  const input = useMemo(() => {
    const size = inputSize;
    const arr = new Float32Array(size * size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const sx = Math.min(63, Math.round((x / (size - 1)) * 63));
        const sy = Math.min(63, Math.round((y / (size - 1)) * 63));
        if (resizedData) {
          const off = (sy * 64 + sx) * 4;
          if (channel === 'r') arr[y * size + x] = resizedData[off] / 255;
          else if (channel === 'g') arr[y * size + x] = resizedData[off + 1] / 255;
          else if (channel === 'b') arr[y * size + x] = resizedData[off + 2] / 255;
          else arr[y * size + x] = (0.299 * resizedData[off] + 0.587 * resizedData[off + 1] + 0.114 * resizedData[off + 2]) / 255;
        } else {
          arr[y * size + x] = 0.5 + 0.35 * Math.sin(x * 0.75) * Math.cos(y * 0.75);
        }
      }
    }
    return arr;
  }, [inputSize, resizedData, channel]);

  const outSize = outputSize(inputSize, kernelSize, stride, padding);
  const validOut = outSize > 0;
  const maxX = Math.max(0, outSize - 1);
  const maxY = Math.max(0, outSize - 1);

  const result = useMemo(() => {
    if (!validOut) return new Float32Array(0);
    const raw = convolution2d(input, inputSize, weights, kernelSize, padding, stride);
    return showBias ? raw.map((v) => v + bias) : raw;
  }, [validOut, input, inputSize, weights, kernelSize, padding, stride, showBias, bias]);

  const windowValues = useMemo(() => {
    if (!validOut) return [];
    const area = kernelSize * kernelSize;
    return Array.from({ length: area }, (_, idx) => {
      const kx = idx % kernelSize;
      const ky = Math.floor(idx / kernelSize);
      const px = position.x * stride - padding + kx;
      const py = position.y * stride - padding + ky;
      const inside = px >= 0 && py >= 0 && px < inputSize && py < inputSize;
      return {
        value: inside ? input[py * inputSize + px] : 0,
        weight: weights[idx] ?? 0,
        inside,
      };
    });
  }, [validOut, position, stride, padding, kernelSize, weights, input, inputSize]);

  const selectedValue = validOut ? result[position.y * outSize + position.x] ?? 0 : 0;
  const maxAbs = Math.max(0.0001, ...Array.from(result, Math.abs));
  const move = (dx: number, dy: number) =>
    setPosition((curr) => ({
      x: Math.max(0, Math.min(maxX, curr.x + dx)),
      y: Math.max(0, Math.min(maxY, curr.y + dy)),
    }));

  return (
    <div className="stack-lg">
      <div className="conv-lab-grid">
        <div className="card stack-md">
          <div className="spread">
            <h3>Kernel & Geometry</h3>
            <EvidenceBadge kind="simulation">Exact arithmetic</EvidenceBadge>
          </div>

          <div>
            <label className="field-label" htmlFor="kernel-preset-select">
              Kernel Preset
            </label>
            <select
              id="kernel-preset-select"
              className="select"
              value={preset}
              onChange={(event) => {
                const idx = Number(event.target.value);
                if (idx >= 0) {
                  setPreset(idx);
                  setKernelSize(3);
                  setWeights(PRESETS[idx].weights);
                  setPosition({ x: 0, y: 0 });
                }
              }}
            >
              {PRESETS.map((item, idx) => (
                <option key={item.name} value={idx}>
                  {item.name}
                </option>
              ))}
              {preset === -1 && <option value={-1}>Custom Kernel</option>}
            </select>
            <p className="caption" style={{ marginTop: 6 }}>
              {preset >= 0 ? PRESETS[preset].note : 'Custom coefficients active.'}
            </p>
          </div>

          <div
            className="kernel-matrix"
            style={{ '--ks': kernelSize } as React.CSSProperties}
          >
            {Array.from({ length: kernelSize * kernelSize }, (_, idx) => (
              <input
                key={idx}
                aria-label={`Kernel weight row ${Math.floor(idx / kernelSize) + 1} col ${(idx % kernelSize) + 1}`}
                type="number"
                step="0.05"
                value={Number((weights[idx] ?? 0).toFixed(3))}
                onChange={(event) => {
                  const next = [...weights];
                  next[idx] = Number(event.target.value);
                  setWeights(next);
                  setPreset(-1);
                }}
              />
            ))}
          </div>

          <RangeField
            label="Kernel size"
            value={kernelSize}
            min={1}
            max={5}
            onChange={(val) => {
              setKernelSize(val);
              setWeights(
                Array.from({ length: val * val }, (_, idx) =>
                  idx === Math.floor((val * val) / 2) ? 1 : 0,
                ),
              );
              setPreset(-1);
              setPosition({ x: 0, y: 0 });
            }}
            format={(v) => `${v} × ${v}`}
          />

          <RangeField
            label="Stride"
            value={stride}
            min={1}
            max={3}
            onChange={(val) => {
              setStride(val);
              setPosition({ x: 0, y: 0 });
            }}
          />

          <RangeField
            label="Zero padding"
            value={padding}
            min={0}
            max={Math.max(0, Math.min(4, inputSize - 1))}
            onChange={(val) => {
              setPadding(val);
              setPosition({ x: 0, y: 0 });
            }}
            format={(v) => `${v} px`}
          />

          <RangeField
            label="Input sample grid"
            value={inputSize}
            min={4}
            max={10}
            onChange={(val) => {
              setInputSize(val);
              setPadding((p) => Math.min(p, val - 1));
              setPosition({ x: 0, y: 0 });
            }}
            format={(v) => `${v} × ${v}`}
          />

          <Segmented
            label="Input channel"
            value={channel}
            onChange={setChannel}
            options={[
              { value: 'r', label: 'R' },
              { value: 'g', label: 'G' },
              { value: 'b', label: 'B' },
              { value: 'gray', label: 'Gray' },
            ]}
          />

          <label className="toggle-label">
            <input
              type="checkbox"
              checked={showBias}
              onChange={(event) => setShowBias(event.target.checked)}
            />
            <span>Add scalar bias</span>
          </label>
          {showBias && (
            <RangeField label="Bias" value={bias} min={-1} max={1} step={0.05} onChange={setBias} />
          )}
        </div>

        <div className="stack-md">
          <div className="grid-2">
            <div className="card stack-md">
              <div className="spread">
                <div>
                  <h3>Input · {inputSize} × {inputSize}</h3>
                  <p className="caption">Active window for output ({position.x}, {position.y})</p>
                </div>
                <span className="evidence-badge info">{channel.toUpperCase()}</span>
              </div>

              <div className="conv-matrix-grid" style={{ '--n': inputSize } as React.CSSProperties}>
                {Array.from(input).map((val, idx) => {
                  const x = idx % inputSize;
                  const y = Math.floor(idx / inputSize);
                  const active =
                    validOut &&
                    x >= position.x * stride - padding &&
                    y >= position.y * stride - padding &&
                    x < position.x * stride - padding + kernelSize &&
                    y < position.y * stride - padding + kernelSize;
                  return (
                    <div
                      key={idx}
                      className={`conv-cell ${active ? 'active-window' : ''}`}
                      style={{ background: `rgba(56, 189, 248, ${0.12 + val * 0.65})` }}
                    >
                      {val.toFixed(2).replace('0.', '.')}
                    </div>
                  );
                })}
              </div>

              <p className="caption mono">
                out = ⌊({inputSize} + 2·{padding} − {kernelSize}) / {stride}⌋ + 1 = {outSize}
              </p>
            </div>

            <div className="card stack-md">
              <div className="spread">
                <div>
                  <h3>Output · {outSize} × {outSize}</h3>
                  <p className="caption">Click any output cell to inspect arithmetic.</p>
                </div>
                <span className="evidence-badge actual">cross-corr</span>
              </div>

              {validOut ? (
                <div className="conv-matrix-grid" style={{ '--n': outSize } as React.CSSProperties}>
                  {Array.from(result).map((val, idx) => {
                    const x = idx % outSize;
                    const y = Math.floor(idx / outSize);
                    const selected = x === position.x && y === position.y;
                    return (
                      <button
                        key={idx}
                        type="button"
                        className={`conv-cell ${selected ? 'selected-out' : ''}`}
                        style={{
                          background: `rgba(52, 211, 153, ${Math.min(0.88, 0.1 + (Math.abs(val) / maxAbs) * 0.7)})`,
                        }}
                        onClick={() => setPosition({ x, y })}
                        aria-label={`Output ${x}, ${y}: ${val.toFixed(4)}`}
                      >
                        {val.toFixed(2).replace('0.', '.')}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <Callout variant="warning">
                  Kernel is larger than the padded input. Reduce kernel size or increase input grid.
                </Callout>
              )}

              <div className="row-wrap">
                <button type="button" className="btn sm" onClick={() => move(-1, 0)} disabled={position.x === 0}>
                  ←
                </button>
                <button type="button" className="btn sm" onClick={() => move(0, -1)} disabled={position.y === 0}>
                  ↑
                </button>
                <button type="button" className="btn sm" onClick={() => move(0, 1)} disabled={position.y >= maxY}>
                  ↓
                </button>
                <button type="button" className="btn sm" onClick={() => move(1, 0)} disabled={position.x >= maxX}>
                  →
                </button>
                <span className="caption mono">
                  output ({position.x}, {position.y})
                </span>
              </div>
            </div>
          </div>

          <div className="card card-elevated stack-md">
            <div className="spread">
              <div>
                <h3>Live Dot-Product Arithmetic</h3>
                <p className="small">Window values × kernel weights summed into one output scalar.</p>
              </div>
              <PlaybackControls
                playing={playback.playing}
                onPlay={() => {
                  if (validOut) {
                    playback.play((index) => {
                      const next = index + 1;
                      setPosition({ x: next % outSize, y: Math.floor(next / outSize) % outSize });
                      return next + 1;
                    });
                  }
                }}
                onPause={playback.stop}
                onReset={() => {
                  playback.stop();
                  playback.reset();
                  setPosition({ x: 0, y: 0 });
                }}
                onStepBack={() => {
                  playback.stop();
                  move(-1, 0);
                }}
                onStepForward={() => {
                  playback.stop();
                  move(1, 0);
                }}
              />
            </div>

            <div className="row-wrap" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
              <div
                className="kernel-matrix"
                style={{ '--ks': kernelSize, flex: '1 1 280px', maxWidth: 420 } as React.CSSProperties}
              >
                {windowValues.map((cell, idx) => (
                  <div
                    key={idx}
                    className="card"
                    style={{
                      padding: 10,
                      textAlign: 'center',
                      background: cell.inside ? 'var(--bg-elevated)' : 'var(--amber-soft)',
                    }}
                  >
                    <strong className="mono" style={{ display: 'block', fontSize: '0.92rem' }}>
                      {cell.value.toFixed(2)}
                    </strong>
                    <span className="caption mono">× {cell.weight.toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="card" style={{ padding: 20, minWidth: 220, textAlign: 'center' }}>
                <span className="field-label">Resulting Activation</span>
                <div className="stat-value green">{validOut ? selectedValue.toFixed(5) : '—'}</div>
                <span className="caption mono">{outSize * outSize} total output cells</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card stack-md">
          <h3>How This Scales Inside the VAE Encoder</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Stage</th>
                  <th>Channels</th>
                  <th>Spatial Size</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Stage 1</td>
                  <td className="mono">3 → 64</td>
                  <td className="mono">64×64 → 32×32</td>
                </tr>
                <tr>
                  <td>Stage 2</td>
                  <td className="mono">64 → 128</td>
                  <td className="mono">32×32 → 16×16</td>
                </tr>
                <tr>
                  <td>Stage 3</td>
                  <td className="mono">128 → 256</td>
                  <td className="mono">16×16 → 8×8</td>
                </tr>
                <tr>
                  <td>Stage 4</td>
                  <td className="mono">256 → 512</td>
                  <td className="mono">8×8 → 4×4</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <CodeBlock
          title="ResBlock · Notebook Cell 3 (vae_model.py)"
          code={`class ResBlock(nn.Module):
    def __init__(self, channels):
        super().__init__()
        self.conv = nn.Sequential(
            nn.Conv2d(channels, channels, 3, 1, 1),
            nn.BatchNorm2d(channels),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Conv2d(channels, channels, 3, 1, 1),
            nn.BatchNorm2d(channels),
        )
        self.act = nn.LeakyReLU(0.2, inplace=True)

    def forward(self, x):
        return self.act(x + self.conv(x))`}
        />
      </div>
    </div>
  );
}
