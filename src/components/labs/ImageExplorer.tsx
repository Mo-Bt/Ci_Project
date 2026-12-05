import {
  type CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Crosshair,
  Image as ImageIcon,
  Layers,
  Scan,
  Upload,
} from "lucide-react";
import { CLASS_NAMES, SAMPLE_IMAGES } from "../../data/project";
import { ImageLabProvider, useImageLab } from "./ImageLabProvider";
import {
  Badge,
  Callout,
  EmptyState,
  EvidenceBadge,
  RangeField,
  Segmented,
  Tabs,
} from "../ui";
import { Section } from "../ui";
import { ConvolutionLab } from "./ConvolutionLab";

const CHANNEL_COLORS = ["#ff5c6c", "#39d98a", "#5b8cff"];

export function ImageExplorer() {
  return (
    <ImageLabProvider>
      <ImageExplorerContent />
    </ImageLabProvider>
  );
}

export function ImageLabSections() {
  return (
    <ImageLabProvider>
      <Section
        id="pixel-lab"
        number="04"
        eyebrow="Local image & tensor lab"
        title="Every pixel is inspectable."
        description="Upload or select a recorded sample, click any pixel, toggle RGB channels, and inspect real NHWC/NCHW values. The selected image also drives the convolution playground."
      >
        <ImageExplorerContent />
      </Section>
      <Section
        id="preprocessing"
        number="05"
        eyebrow="Preprocessing lab"
        title="The exact path into the model."
        description="The notebook uses a deliberately simple pipeline. Change layout, batch size, and flip preview to see the resulting shape and memory without inventing normalization steps."
      >
        <PreprocessingLab />
      </Section>
      <Section
        id="convolution"
        number="06"
        eyebrow="CNN convolution playground"
        title="Move the kernel. See the arithmetic."
        description="Edit learned-filter-style coefficients, stride, and zero padding. The highlighted window and output remain synchronized as you play or step through positions."
      >
        <ConvolutionWorkspace />
      </Section>
    </ImageLabProvider>
  );
}

function ConvolutionWorkspace() {
  const { resizedData } = useImageLab();
  return <ConvolutionLab data={resizedData} />;
}

function ImageExplorerContent() {
  const lab = useImageLab();
  const [channel, setChannel] = useState<"rgb" | "r" | "g" | "b" | "gray">(
    "rgb",
  );
  const [position, setPosition] = useState({ x: 32, y: 32 });
  const [zoom, setZoom] = useState(6);
  const [classFilter, setClassFilter] = useState("all");
  const [dragging, setDragging] = useState(false);
  const [tab, setTab] = useState<"image" | "tensor">("image");
  const fileRef = useRef<HTMLInputElement>(null);
  const samples = SAMPLE_IMAGES.filter(
    (sample) => classFilter === "all" || sample.class === classFilter,
  );

  const rgb = useCallback(() => {
    const data = lab.resizedData;
    if (!data) return null;
    const offset = (position.y * 64 + position.x) * 4;
    return [data[offset], data[offset + 1], data[offset + 2]];
  }, [lab.resizedData, position]);

  const selectPosition = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setPosition({
      x: Math.max(
        0,
        Math.min(
          63,
          Math.floor(((event.clientX - rect.left) / rect.width) * 64),
        ),
      ),
      y: Math.max(
        0,
        Math.min(
          63,
          Math.floor(((event.clientY - rect.top) / rect.height) * 64),
        ),
      ),
    });
  };

  return (
    <>
      <div className="upload-bar">
        <button
          className={`upload-target ${dragging ? "dragging" : ""}`}
          onClick={() => fileRef.current?.click()}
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
        >
          <span className="upload-icon">
            <Upload size={18} />
          </span>
          <span>
            <strong>Drop an image here or browse</strong>
            <span className="muted small">
              PNG, JPEG, WebP or GIF · max 12 MB · local processing only
            </span>
          </span>
        </button>
        <input
          ref={fileRef}
          className="sr-only"
          type="file"
          accept="image/*"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) lab.loadFile(file);
            event.target.value = "";
          }}
        />
        <div className="upload-status">
          <EvidenceBadge>Local browser calculation</EvidenceBadge>
          <span className="tiny muted">No network upload</span>
        </div>
      </div>
      {lab.error && (
        <Callout variant="danger" title="Image error">
          {lab.error}
        </Callout>
      )}
      <div className="lab-layout explorer-layout">
        <div className="panel image-source-panel">
          <div className="panel-heading">
            <div>
              <h3>Source image</h3>
              <p className="muted tiny">
                Choose a recorded sample or inspect your own image.
              </p>
            </div>
            <ImageIcon size={17} />
          </div>
          <label className="field-label" htmlFor="sample-class">
            Filter notebook sample class
          </label>
          <select
            id="sample-class"
            className="select"
            value={classFilter}
            onChange={(event) => setClassFilter(event.target.value)}
          >
            <option value="all">All classes</option>
            {CLASS_NAMES.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
          <div className="sample-picker">
            {samples.map((sample) => (
              <button
                key={sample.src}
                className={`sample-thumb ${lab.src === sample.src ? "selected" : ""}`}
                onClick={() => {
                  lab.selectSample(sample.src, sample.name);
                  setPosition({ x: 32, y: 32 });
                }}
                title={sample.name}
              >
                <img
                  src={sample.src}
                  alt={`${sample.class} notebook sample`}
                  loading="lazy"
                />
                <span>{sample.class}</span>
              </button>
            ))}
          </div>
          <div className="file-meta">
            <div>
              <span>File</span>
              <strong title={lab.name}>{lab.name}</strong>
            </div>
            <div>
              <span>Decoded dimensions</span>
              <strong>
                {lab.width || "—"} × {lab.height || "—"}
              </strong>
            </div>
          </div>
          <Callout variant="simulation">{lab.provenance}</Callout>
        </div>

        <div className="panel image-canvas-panel">
          <div className="panel-heading">
            <div>
              <h3>Pixel inspector</h3>
              <p className="muted tiny">
                Click the 64 × 64 display to read a coordinate.
              </p>
            </div>
            <Crosshair size={17} />
          </div>
          <Segmented
            label="Display channel"
            value={channel}
            onChange={setChannel}
            options={[
              { value: "rgb", label: "RGB" },
              { value: "r", label: "R" },
              { value: "g", label: "G" },
              { value: "b", label: "B" },
              { value: "gray", label: "Gray" },
            ]}
          />
          <div className="canvas-stage">
            {lab.resizedData ? (
              <PixelCanvas
                data={lab.resizedData}
                channel={channel}
                position={position}
                onPick={selectPosition}
                zoom={zoom}
              />
            ) : (
              <EmptyState
                title={lab.loading ? "Decoding image…" : "No image selected"}
              >
                Drop or choose an image to begin.
              </EmptyState>
            )}
          </div>
          <div className="coordinate-strip">
            <Scan size={14} />
            <span className="mono">x={position.x}</span>
            <span className="mono">y={position.y}</span>
            <span className="muted tiny">64 × 64 resampled display</span>
          </div>
          <div className="grid-3 compact">
            <div className="pixel-cell">
              <span>R</span>
              <strong>{rgb()?.[0] ?? "—"}</strong>
              <div className="pixel-bar">
                <i
                  style={
                    {
                      width: `${((rgb()?.[0] ?? 0) / 255) * 100}%`,
                      background: CHANNEL_COLORS[0],
                    } as CSSProperties
                  }
                />
              </div>
            </div>
            <div className="pixel-cell">
              <span>G</span>
              <strong>{rgb()?.[1] ?? "—"}</strong>
              <div className="pixel-bar">
                <i
                  style={
                    {
                      width: `${((rgb()?.[1] ?? 0) / 255) * 100}%`,
                      background: CHANNEL_COLORS[1],
                    } as CSSProperties
                  }
                />
              </div>
            </div>
            <div className="pixel-cell">
              <span>B</span>
              <strong>{rgb()?.[2] ?? "—"}</strong>
              <div className="pixel-bar">
                <i
                  style={
                    {
                      width: `${((rgb()?.[2] ?? 0) / 255) * 100}%`,
                      background: CHANNEL_COLORS[2],
                    } as CSSProperties
                  }
                />
              </div>
            </div>
          </div>
          <div className="normalized-readout">
            <span className="mono">
              pixel / 255 = [
              {rgb()
                ?.map((value) => (value / 255).toFixed(3))
                .join(", ") ?? "—"}
              ]
            </span>
            <span className="tiny muted">
              Mean/std normalization is <strong>not</strong> in the notebook.
            </span>
          </div>
        </div>

        <div className="panel inspector-panel">
          <div className="panel-heading">
            <div>
              <h3>Tensor inspector</h3>
              <p className="muted tiny">Real values from this image.</p>
            </div>
            <Layers size={17} />
          </div>
          <Tabs
            label="Tensor inspector view"
            value={tab}
            onChange={setTab}
            options={[
              { value: "image", label: "Pixel patch" },
              { value: "tensor", label: "Tensor shape" },
            ]}
          />
          {tab === "image" ? (
            <div className="patch-wrap">
              <PixelPatch
                data={lab.resizedData}
                position={position}
                zoom={zoom}
              />
              <p className="tiny muted center">
                7 × 7 neighborhood · nearest-neighbor zoom
              </p>
            </div>
          ) : (
            <TensorInspector />
          )}
          <RangeField
            label="Pixel zoom"
            value={zoom}
            min={4}
            max={20}
            step={2}
            onChange={setZoom}
            format={(value) => `${value}×`}
          />
          <div className="inspector-block">
            <span className="field-label">Selected pixel · NHWC</span>
            <div className="vector-box mono">
              [
              {rgb()
                ?.map((value) => value.toFixed(0).padStart(3))
                .join(", ") ?? "—"}
              ]
            </div>
          </div>
          <div className="inspector-block">
            <span className="field-label">Selected pixel · NCHW</span>
            <div className="vector-box mono mono-stack">
              <span>[{rgb()?.[0] ?? "—"}]</span>
              <span>[{rgb()?.[1] ?? "—"}]</span>
              <span>[{rgb()?.[2] ?? "—"}]</span>
            </div>
          </div>
          <Callout>
            Memory layout is a view over the same numbers; NCHW/NHWC conversion
            changes index order, not image content.
          </Callout>
        </div>
      </div>
    </>
  );
}

export function PreprocessingLab() {
  const lab = useImageLab();
  return (
    <>
      <div className="panel preprocessing-panel">
        <div className="panel-heading">
          <div>
            <h3>Notebook preprocessing</h3>
            <p className="muted tiny">
              The browser reproduces each operation, but PyTorch's exact
              bilinear resize and training-time random augmentation may differ.
            </p>
          </div>
          <EvidenceBadge kind="simulation">
            Educational reimplementation
          </EvidenceBadge>
        </div>
        <div className="preprocess-flow">
          <div className="flow-node">
            <span className="flow-index">01</span>
            <strong>Decode</strong>
            <code>
              {lab.width || "—"} × {lab.height || "—"} × 3
            </code>
            <span>uint8 source</span>
          </div>
          <span className="flow-arrow">→</span>
          <div className="flow-node">
            <span className="flow-index">02</span>
            <strong>Resize</strong>
            <code>64 × 64 × 3</code>
            <span>Resize((64, 64))</span>
          </div>
          <span className="flow-arrow">→</span>
          <div className="flow-node">
            <span className="flow-index">03</span>
            <strong>Horizontal flip</strong>
            <code>{lab.flip ? "flipped" : "unchanged"}</code>
            <span>training only · p = 0.5</span>
          </div>
          <span className="flow-arrow">→</span>
          <div className="flow-node">
            <span className="flow-index">04</span>
            <strong>ToTensor</strong>
            <code>float32 · NHWC → NCHW</code>
            <span>divide each channel by 255</span>
          </div>
          <span className="flow-arrow">→</span>
          <div className="flow-node active">
            <span className="flow-index">05</span>
            <strong>Model input</strong>
            <code>
              {lab.layout === "NCHW"
                ? `${lab.batchSize} × 3 × 64 × 64`
                : `${lab.batchSize} × 64 × 64 × 3`}
            </code>
            <span>values in [0, 1]</span>
          </div>
        </div>
        <div className="control-row">
          <label className="toggle">
            <input
              type="checkbox"
              checked={lab.flip}
              onChange={(event) => lab.setFlip(event.target.checked)}
            />
            <span />
            Preview horizontal flip
          </label>
          <Segmented
            label="Model tensor layout"
            value={lab.layout}
            onChange={lab.setLayout}
            options={[
              { value: "NCHW", label: "NCHW · actual" },
              { value: "NHWC", label: "NHWC · compare" },
            ]}
          />
          <label className="inline-field">
            Batch size{" "}
            <input
              type="number"
              min={1}
              max={16}
              value={lab.batchSize}
              onChange={(event) =>
                lab.setBatchSize(
                  Math.max(1, Math.min(16, Number(event.target.value) || 1)),
                )
              }
            />
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={lab.normalize}
              onChange={(event) => lab.setNormalize(event.target.checked)}
              disabled
            />
            <span />
            Mean/std normalize <Badge>not used</Badge>
          </label>
        </div>
        <div className="preprocess-readouts">
          <div>
            <span>Input dtype</span>
            <strong className="mono">float32</strong>
          </div>
          <div>
            <span>Shape ({lab.layout})</span>
            <strong className="mono">
              {lab.layout === "NCHW"
                ? `[${lab.batchSize}, 3, 64, 64]`
                : `[${lab.batchSize}, 64, 64, 3]`}
            </strong>
          </div>
          <div>
            <span>Model memory</span>
            <strong className="mono">
              {formatBytes(12 * 64 * 64 * lab.batchSize)}
            </strong>
          </div>
          <div>
            <span>Range</span>
            <strong className="mono">[0.000, 1.000]</strong>
          </div>
        </div>
      </div>
    </>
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
  channel: "rgb" | "r" | "g" | "b" | "gray";
  position: { x: number; y: number };
  onPick: (event: React.MouseEvent<HTMLCanvasElement>) => void;
  zoom: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const imageData = new ImageData(64, 64);
    for (let index = 0; index < data.length; index += 4) {
      let [r, g, b] = [data[index], data[index + 1], data[index + 2]];
      if (channel === "r") {
        g = 0;
        b = 0;
      }
      if (channel === "g") {
        r = 0;
        b = 0;
      }
      if (channel === "b") {
        r = 0;
        g = 0;
      }
      if (channel === "gray") {
        const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
        [r, g, b] = [gray, gray, gray];
      }
      imageData.data[index] = r;
      imageData.data[index + 1] = g;
      imageData.data[index + 2] = b;
      imageData.data[index + 3] = 255;
    }
    canvas.getContext("2d")?.putImageData(imageData, 0, 0);
  }, [data, channel]);
  return (
    <div className="canvas-stack">
      <canvas
        ref={canvasRef}
        width={64}
        height={64}
        onClick={onPick}
        aria-label="64 by 64 resampled image. Click to select a pixel."
        style={{
          width: `${64 * zoom}px`,
          height: "auto",
          maxWidth: "100%",
          aspectRatio: "1",
        }}
      />
      <div
        className="crosshair"
        style={{
          left: `${((position.x + 0.5) / 64) * 100}%`,
          top: `${((position.y + 0.5) / 64) * 100}%`,
        }}
      />
    </div>
  );
}

function PixelPatch({
  data,
  position,
  zoom,
}: {
  data: Uint8ClampedArray | null;
  position: { x: number; y: number };
  zoom: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, 112, 112);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const x = position.x + dx;
        const y = position.y + dy;
        const offset =
          (Math.max(0, Math.min(63, y)) * 64 + Math.max(0, Math.min(63, x))) *
          4;
        context.fillStyle = `rgb(${data[offset]},${data[offset + 1]},${data[offset + 2]})`;
        context.fillRect((dx + 3) * 16, (dy + 3) * 16, 16, 16);
        context.strokeStyle =
          dx === 0 && dy === 0 ? "white" : "rgba(255,255,255,.16)";
        context.lineWidth = dx === 0 && dy === 0 ? 2 : 1;
        context.strokeRect((dx + 3) * 16, (dy + 3) * 16, 16, 16);
      }
    }
  }, [data, position]);
  return (
    <canvas
      ref={canvasRef}
      width={112}
      height={112}
      style={{ width: (112 * zoom) / 8, maxWidth: "100%", aspectRatio: "1" }}
      className="patch-canvas"
      aria-label="Seven by seven pixel neighborhood"
    />
  );
}

function TensorInspector() {
  const { layout, batchSize, modelData } = useImageLab();
  const indices = useMemo(() => {
    const list: number[] = [];
    const count = Math.min(12, 64 * 64);
    for (let index = 0; index < count; index++)
      list.push((index * 197) % (64 * 64));
    return [...new Set(list)];
  }, []);
  return (
    <div className="tensor-view">
      <div className="tensor-shape">
        {layout === "NCHW"
          ? `[${batchSize}, 3, 64, 64]`
          : `[${batchSize}, 64, 64, 3]`}
      </div>
      <div className="channel-stack">
        {[0, 1, 2].map((channel) => (
          <div key={channel}>
            <span style={{ color: CHANNEL_COLORS[channel] }}>
              {["R", "G", "B"][channel]}
            </span>
            <div className="mini-grid">
              {indices.slice(0, 10).map((pixel) => {
                const value = modelData
                  ? modelData[
                      layout === "NCHW"
                        ? channel * 4096 + pixel
                        : pixel * 3 + channel
                    ]
                  : 0;
                return (
                  <i
                    key={pixel}
                    style={{
                      background: `rgba(${channel === 0 ? "255,92,108" : channel === 1 ? "57,217,138" : "91,140,255"},${0.12 + value * 0.88})`,
                    }}
                    title={`pixel ${pixel}: ${value.toFixed(4)}`}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <p className="tiny muted">
        Ten spatial samples per channel. Each cell is a real normalized value
        from this image.
      </p>
      <div className="memory-order">
        <strong>Index order</strong>
        <code>
          {layout === "NCHW"
            ? "batch → channel → row → column"
            : "batch → row → column → channel"}
        </code>
      </div>
    </div>
  );
}

function formatBytes(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}
