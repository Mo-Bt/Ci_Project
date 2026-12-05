import { useMemo, useState } from "react";
import { Info } from "lucide-react";
import { convolution2d, outputSize } from "../../utils/science";
import {
  Callout,
  EvidenceBadge,
  PlaybackControls,
  RangeField,
  Segmented,
} from "../ui";
import { usePlayback } from "../../hooks/usePlayback";
import { useReducedMotion } from "../../hooks/useReducedMotion";

interface KernelPreset {
  name: string;
  note: string;
  weights: number[];
}

const PRESETS: KernelPreset[] = [
  {
    name: "Identity",
    note: "Passes the selected value through.",
    weights: [0, 0, 0, 0, 1, 0, 0, 0, 0],
  },
  {
    name: "Edge",
    note: "Highlights local discontinuities.",
    weights: [0, -1, 0, -1, 4, -1, 0, -1, 0],
  },
  {
    name: "Sharpen",
    note: "Amplifies center detail; may clip.",
    weights: [0, -1, 0, -1, 5, -1, 0, -1, 0],
  },
  {
    name: "Box blur",
    note: "Averages a 3 × 3 region.",
    weights: [1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9],
  },
  {
    name: "Gaussian-like",
    note: "Separable-style smoothing weights.",
    weights: [
      1 / 16,
      2 / 16,
      1 / 16,
      2 / 16,
      4 / 16,
      2 / 16,
      1 / 16,
      2 / 16,
      1 / 16,
    ],
  },
  {
    name: "Vertical edge",
    note: "Sobel-like directional response.",
    weights: [1, 0, -1, 2, 0, -2, 1, 0, -1],
  },
];

export function ConvolutionLab({ data }: { data: Uint8ClampedArray | null }) {
  const [preset, setPreset] = useState(1);
  const [weights, setWeights] = useState<number[]>(PRESETS[1].weights);
  const [stride, setStride] = useState(1);
  const [padding, setPadding] = useState(1);
  const [inputSize, setInputSize] = useState(8);
  const [kernelSize, setKernelSize] = useState(3);
  const [channel, setChannel] = useState<"r" | "g" | "b" | "gray">("r");
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [showBias, setShowBias] = useState(false);
  const [bias, setBias] = useState(0);
  const reducedMotion = useReducedMotion();
  const autoDelay = reducedMotion ? 1000 : 550;
  const playback = usePlayback({ interval: autoDelay });

  const input = useMemo(() => {
    const size = inputSize;
    const output = new Float32Array(size * size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const sourceX = Math.min(63, Math.round((x / (size - 1)) * 63));
        const sourceY = Math.min(63, Math.round((y / (size - 1)) * 63));
        let value = data ? data[(sourceY * 64 + sourceX) * 4] / 255 : 0;
        if (data && channel !== "r") {
          const offset = (sourceY * 64 + sourceX) * 4;
          if (channel === "g") value = data[offset + 1] / 255;
          if (channel === "b") value = data[offset + 2] / 255;
          if (channel === "gray")
            value =
              (0.299 * data[offset] +
                0.587 * data[offset + 1] +
                0.114 * data[offset + 2]) /
              255;
        } else if (!data) {
          value = 0.5 + 0.35 * Math.sin(x * 0.75) * Math.cos(y * 0.75);
        }
        output[y * size + x] = value;
      }
    }
    return output;
  }, [inputSize, data, channel]);

  const outSize = outputSize(inputSize, kernelSize, stride, padding);
  const result = useMemo(() => {
    const raw = convolution2d(
      input,
      inputSize,
      weights,
      kernelSize,
      padding,
      stride,
    );
    return showBias ? raw.map((value) => value + bias) : raw;
  }, [input, inputSize, weights, kernelSize, padding, stride, showBias, bias]);
  const cells = outSize * outSize;
  const kernelArea = kernelSize * kernelSize;
  const padded = inputSize + padding * 2;
  const maxX = Math.max(0, outSize - 1);
  const maxY = Math.max(0, outSize - 1);
  const validOut = outSize > 0;
  const windowValues = useMemo(() => {
    if (!validOut) return [];
    return Array.from({ length: kernelArea }, (_, index) => {
      const kx = index % kernelSize;
      const ky = Math.floor(index / kernelSize);
      const px = position.x * stride - padding + kx;
      const py = position.y * stride - padding + ky;
      const inside = px >= 0 && py >= 0 && px < inputSize && py < inputSize;
      return {
        value: inside ? input[py * inputSize + px] : 0,
        weight: weights[index] ?? 0,
        inside,
      };
    });
  }, [
    validOut,
    position,
    stride,
    padding,
    kernelSize,
    kernelArea,
    weights,
    input,
    inputSize,
  ]);

  const setPresetIndex = (index: number) => {
    setPreset(index);
    setWeights(PRESETS[index].weights);
  };

  const move = (dx: number, dy: number) =>
    setPosition((current) => ({
      x: Math.max(0, Math.min(maxX, current.x + dx)),
      y: Math.max(0, Math.min(maxY, current.y + dy)),
    }));
  const selectedValue = validOut
    ? (result[position.y * outSize + position.x] ?? 0)
    : 0;
  const maxAbs = Math.max(0.0001, ...Array.from(result, Math.abs));

  return (
    <div className="conv-lab">
      <div className="panel conv-controls">
        <div className="panel-heading">
          <div>
            <h3>Kernel & geometry</h3>
            <p className="muted tiny">
              Controls recalculate the output immediately.
            </p>
          </div>
        </div>
        <label className="field-label" htmlFor="kernel-preset">
          Kernel preset
        </label>
        <select
          id="kernel-preset"
          className="select"
          value={preset}
          onChange={(event) => setPresetIndex(Number(event.target.value))}
        >
          {PRESETS.map((item, index) => (
            <option key={item.name} value={index}>
              {item.name}
            </option>
          ))}
        </select>
        <p className="tiny muted" style={{ minHeight: 34 }}>
          {PRESETS[preset].note} Edit any coefficient below.
        </p>
        <div
          className="kernel-editor"
          style={{ "--ks": kernelSize } as React.CSSProperties}
        >
          {Array.from({ length: kernelArea }, (_, index) => (
            <input
              key={index}
              aria-label={`Kernel row ${Math.floor(index / kernelSize) + 1} column ${(index % kernelSize) + 1}`}
              type="number"
              step="0.05"
              value={Number((weights[index] ?? 0).toFixed(3))}
              onChange={(event) => {
                const next = [...weights];
                next[index] = Number(event.target.value);
                setWeights(next);
                setPreset(-1);
              }}
            />
          ))}
        </div>
        {preset === -1 && (
          <select
            className="select small"
            aria-label="Custom kernel preset"
            value={-1}
            onChange={(event) => setPresetIndex(Number(event.target.value))}
          >
            <option value={-1}>Custom kernel</option>
            {PRESETS.map((item, index) => (
              <option key={item.name} value={index}>
                {item.name}
              </option>
            ))}
          </select>
        )}
        <RangeField
          label="Kernel size"
          value={kernelSize}
          min={1}
          max={5}
          onChange={(value) => {
            setKernelSize(value);
            setWeights(
              Array.from({ length: value * value }, (_, index) =>
                index === Math.floor((value * value) / 2) ? 1 : 0,
              ),
            );
            setPreset(0);
            setPosition({ x: 0, y: 0 });
          }}
          format={(value) => `${value} × ${value}`}
        />
        <RangeField
          label="Stride"
          value={stride}
          min={1}
          max={3}
          onChange={(value) => {
            setStride(value);
            setPosition({ x: 0, y: 0 });
          }}
        />
        <RangeField
          label="Zero padding"
          value={padding}
          min={0}
          max={Math.max(0, Math.min(4, inputSize - 1))}
          onChange={(value) => {
            setPadding(value);
            setPosition({ x: 0, y: 0 });
          }}
          format={(value) => `${value} pixels`}
        />
        <RangeField
          label="Input crop"
          value={inputSize}
          min={3}
          max={12}
          onChange={(value) => {
            setInputSize(value);
            setPadding((current) => Math.min(current, 4, value - 1));
            const nextKernel = Math.min(kernelSize, value);
            setKernelSize(nextKernel);
            setWeights(
              Array.from({ length: nextKernel * nextKernel }, (_, index) =>
                index === Math.floor((nextKernel * nextKernel) / 2) ? 1 : 0,
              ),
            );
            setPreset(0);
            setPosition({ x: 0, y: 0 });
          }}
          format={(value) => `${value} × ${value}`}
        />
        <Segmented
          label="Input channel"
          value={channel}
          onChange={setChannel}
          options={[
            { value: "r", label: "R" },
            { value: "g", label: "G" },
            { value: "b", label: "B" },
            { value: "gray", label: "Gray" },
          ]}
        />
        <label className="toggle">
          <input
            type="checkbox"
            checked={showBias}
            onChange={(event) => setShowBias(event.target.checked)}
          />
          <span />
          Add bias
        </label>
        {showBias && (
          <RangeField
            label="Bias"
            value={bias}
            min={-1}
            max={1}
            step={0.05}
            onChange={setBias}
          />
        )}
        <Callout variant="simulation" title="Exact scope">
          The convolution arithmetic is exact cross-correlation; the input is
          your selected image crop. This is not a learned notebook filter.
        </Callout>
      </div>

      <div className="conv-workspace">
        <div className="grid-2">
          <div className="panel conv-grid-panel">
            <div className="panel-heading">
              <div>
                <h3>
                  Input · {inputSize} × {inputSize}
                </h3>
                <p className="muted tiny">
                  Active window at ({position.x}, {position.y})
                </p>
              </div>
              <span className="mini-tag">{channel.toUpperCase()}</span>
            </div>
            <div
              className="conv-grid input-grid"
              style={{ "--n": inputSize } as React.CSSProperties}
            >
              {Array.from(input).map((value, index) => {
                const x = index % inputSize;
                const y = Math.floor(index / inputSize);
                const active =
                  validOut &&
                  x >= position.x * stride - padding &&
                  y >= position.y * stride - padding &&
                  x < position.x * stride - padding + kernelSize &&
                  y < position.y * stride - padding + kernelSize;
                return (
                  <div
                    key={index}
                    className={`conv-cell ${active ? "active" : ""}`}
                    style={{
                      background: `rgba(91,140,255,${0.06 + value * 0.7})`,
                    }}
                    title={`(${x},${y}): ${value.toFixed(3)}`}
                  >
                    <span>{value.toFixed(2).replace("0.", ".")}</span>
                  </div>
                );
              })}
            </div>
            <div className="formula-chip">
              <span className="mono">
                padded = {padded} × {padded}
              </span>
              <span>
                out = ⌊({padded} − {kernelSize}) / {stride}⌋ + 1 = {outSize}
              </span>
            </div>
          </div>

          <div className="panel conv-grid-panel">
            <div className="panel-heading">
              <div>
                <h3>
                  Output · {outSize} × {outSize}
                </h3>
                <p className="muted tiny">
                  Click an output to move the window.
                </p>
              </div>
              <span className="mini-tag teal">cross-correlation</span>
            </div>
            {validOut ? (
              <div
                className="conv-grid output-grid"
                style={{ "--n": outSize } as React.CSSProperties}
              >
                {Array.from(result).map((value, index) => {
                  const x = index % outSize;
                  const y = Math.floor(index / outSize);
                  const selected = x === position.x && y === position.y;
                  return (
                    <button
                      key={index}
                      className={`conv-cell output-cell ${selected ? "selected" : ""}`}
                      style={{
                        background: `rgba(57,217,138,${Math.min(0.9, 0.05 + (Math.abs(value) / maxAbs) * 0.75)})`,
                      }}
                      onClick={() => setPosition({ x, y })}
                      aria-label={`Output ${x}, ${y}: ${value.toFixed(4)}`}
                    >
                      <span>{value.toFixed(2).replace("0.", ".")}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <Callout variant="warning">
                Kernel is larger than the padded input. Reduce kernel size or
                padding, or increase the input crop.
              </Callout>
            )}
            <div className="conv-nav">
              <button
                className="btn ghost small"
                onClick={() => move(-1, 0)}
                disabled={position.x === 0 || !validOut}
              >
                ←
              </button>
              <button
                className="btn ghost small"
                onClick={() => move(0, -1)}
                disabled={position.y === 0 || !validOut}
              >
                ↑
              </button>
              <button
                className="btn ghost small"
                onClick={() => move(0, 1)}
                disabled={position.y >= maxY || !validOut}
              >
                ↓
              </button>
              <button
                className="btn ghost small"
                onClick={() => move(1, 0)}
                disabled={position.x >= maxX || !validOut}
              >
                →
              </button>
              <span className="mono tiny muted">
                output ({position.x}, {position.y})
              </span>
            </div>
          </div>
        </div>

        <div className="panel operation-panel">
          <div className="operation-heading">
            <div>
              <h3>Selected operation</h3>
              <p className="muted tiny">
                One scalar output, computed from the highlighted window.
              </p>
            </div>
            <PlaybackControls
              playing={playback.playing}
              onPlay={() => {
                if (validOut)
                  playback.play((index) => {
                    const next = index + 1;
                    setPosition({
                      x: next % outSize,
                      y: Math.floor(next / outSize) % outSize,
                    });
                    return next + 1;
                  });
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
          <div className="operation-body">
            <div
              className="operation-window"
              style={{ "--ks": kernelSize } as React.CSSProperties}
            >
              {windowValues.map((cell, index) => (
                <div
                  key={index}
                  className={`operation-cell ${cell.inside ? "" : "zero"}`}
                  title={
                    cell.inside
                      ? `input ${cell.value.toFixed(3)}`
                      : "zero padding"
                  }
                >
                  <strong>{cell.value.toFixed(3)}</strong>
                  <span>× {cell.weight.toFixed(3)}</span>
                </div>
              ))}
            </div>
            <div className="operation-equals">=</div>
            <div className="operation-total">
              <span>Σ (input × kernel){showBias ? " + bias" : ""}</span>
              <strong>{validOut ? selectedValue.toFixed(5) : "—"}</strong>
              <code>
                {validOut
                  ? windowValues
                      .reduce((sum, cell) => sum + cell.value * cell.weight, 0)
                      .toFixed(5)
                  : "—"}
                {showBias ? ` + ${bias.toFixed(2)}` : ""}
              </code>
            </div>
          </div>
          <div className="operation-foot">
            <span>
              Window {Math.min(position.x, maxX) * stride - padding},{" "}
              {Math.min(position.y, maxY) * stride - padding}
            </span>
            <span>
              Parameters for one 3 × 3 output filter: 3 × 3 × C<sub>in</sub> + 1
            </span>
            <span>
              {validOut ? `${cells} output cells` : "invalid geometry"}
            </span>
          </div>
        </div>
      </div>

      <div className="grid-2 bottom-gap">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>How this scales in the VAE</h3>
              <p className="muted tiny">
                Encoder stages use learned 3 × 3 convolutions with bias.
              </p>
            </div>
            <Info size={17} />
          </div>
          <div className="arch-table-wrap">
            <table className="arch-table">
              <thead>
                <tr>
                  <th>Stage</th>
                  <th>
                    C<sub>in</sub> → C<sub>out</sub>
                  </th>
                  <th>Residual 3 × 3 convs</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>stem</td>
                  <td>3 → 64</td>
                  <td>1</td>
                </tr>
                <tr>
                  <td>down 1</td>
                  <td>64 → 128</td>
                  <td>2</td>
                </tr>
                <tr>
                  <td>down 2</td>
                  <td>128 → 256</td>
                  <td>2</td>
                </tr>
                <tr>
                  <td>down 3</td>
                  <td>256 → 512</td>
                  <td>2</td>
                </tr>
              </tbody>
            </table>
          </div>
          <Callout>
            The notebook uses <strong>stride 2</strong> inside the residual
            block to downsample, plus <strong>padding 1</strong>. A 64 × 64
            image becomes 4 × 4.
          </Callout>
        </div>
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>PyTorch reference</h3>
              <p className="muted tiny">Cell 10 · exact residual block.</p>
            </div>
            <EvidenceBadge>Notebook Cell 10</EvidenceBadge>
          </div>
          <pre className="inline-code">
            <code>{`class ResidualBlock(nn.Module):
    def __init__(self, in_ch, out_ch, stride=1):
        super().__init__()
        self.conv1 = nn.Conv2d(
            in_ch, out_ch, 3, stride, 1,
            bias=False
        )
        self.bn1 = nn.BatchNorm2d(out_ch)
        self.conv2 = nn.Conv2d(
            out_ch, out_ch, 3, 1, 1,
            bias=False
        )
        # BatchNorm + SiLU + skip …`}</code>
          </pre>
          <p className="tiny muted">
            This browser lab isolates convolution; it does not run BatchNorm,
            SiLU, or the learned checkpoint.
          </p>
        </div>
      </div>
    </div>
  );
}
