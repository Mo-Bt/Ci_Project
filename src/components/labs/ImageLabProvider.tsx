import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type Layout = "NHWC" | "NCHW";

interface ImageLabContextValue {
  src: string | null;
  name: string;
  provenance: string;
  image: HTMLImageElement | null;
  width: number;
  height: number;
  originalData: Uint8ClampedArray | null;
  resizedData: Uint8ClampedArray | null;
  normalizedData: Float32Array | null;
  modelData: Float32Array | null;
  error: string;
  loading: boolean;
  loadFile: (file: File) => void;
  selectSample: (src: string, name: string) => void;
  flip: boolean;
  setFlip: (value: boolean) => void;
  normalize: boolean;
  setNormalize: (value: boolean) => void;
  layout: Layout;
  setLayout: (value: Layout) => void;
  batchSize: number;
  setBatchSize: (value: number) => void;
}

const ImageLabContext = createContext<ImageLabContextValue | null>(null);

export function ImageLabProvider({ children }: { children: ReactNode }) {
  const [src, setSrc] = useState<string | null>(
    "/assets/samples/cocker-spaniel-1.webp",
  );
  const [name, setName] = useState("cocker-spaniel-1.webp");
  const [provenance, setProvenance] = useState(
    "Recorded VAL sample cropped from notebook Cell 25. Figure pixels are display raster values, not the raw ImageNet file.",
  );
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [flip, setFlip] = useState(false);
  const [normalize, setNormalize] = useState(true);
  const [layout, setLayout] = useState<Layout>("NCHW");
  const [batchSize, setBatchSize] = useState(1);
  const objectUrl = useRef<string | null>(null);

  useEffect(() => {
    if (!src) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    const next = new Image();
    next.onload = () => {
      if (cancelled) return;
      if (next.naturalWidth * next.naturalHeight > 12_000_000) {
        setError(
          "This image has more than 12 megapixels. Choose a smaller image for local pixel inspection.",
        );
        setLoading(false);
        return;
      }
      setImage(next);
      setLoading(false);
    };
    next.onerror = () => {
      if (cancelled) return;
      setError(
        "The image could not be decoded. Try a PNG, JPEG, WebP or GIF file.",
      );
      setLoading(false);
    };
    next.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  useEffect(
    () => () => {
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    },
    [],
  );

  const loadFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Unsupported file type. Choose an image file.");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError("This image is larger than 12 MB. Choose a smaller file.");
      return;
    }
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    const url = URL.createObjectURL(file);
    objectUrl.current = url;
    setSrc(url);
    setName(file.name);
    setProvenance(
      "Local device image. Processing stays in this browser tab and is never uploaded.",
    );
    setError("");
  };

  const selectSample = (nextSrc: string, nextName: string) => {
    if (objectUrl.current) {
      URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = null;
    }
    setSrc(nextSrc);
    setName(nextName);
    setProvenance(
      "Recorded VAL sample cropped from notebook Cell 25. Figure pixels are display raster values, not the raw ImageNet file.",
    );
  };

  const originalData = useMemo(() => {
    if (!image) return null;
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return null;
    context.drawImage(image, 0, 0);
    return context.getImageData(0, 0, canvas.width, canvas.height).data;
  }, [image]);

  const resizedData = useMemo(() => {
    if (!image) return null;
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return null;
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    if (flip) {
      context.translate(64, 0);
      context.scale(-1, 1);
    }
    context.drawImage(image, 0, 0, 64, 64);
    return context.getImageData(0, 0, 64, 64).data;
  }, [image, flip]);

  const normalizedData = useMemo(() => {
    if (!resizedData) return null;
    const output = new Float32Array((resizedData.length / 4) * 3);
    let pointer = 0;
    for (let index = 0; index < resizedData.length; index += 4) {
      output[pointer++] = resizedData[index] / 255;
      output[pointer++] = resizedData[index + 1] / 255;
      output[pointer++] = resizedData[index + 2] / 255;
    }
    return output;
  }, [resizedData]);

  const modelData = useMemo(() => {
    if (!normalizedData) return null;
    if (layout === "NHWC") return normalizedData;
    const planar = new Float32Array(normalizedData.length);
    const plane = 64 * 64;
    for (let channel = 0; channel < 3; channel++) {
      for (let pixel = 0; pixel < plane; pixel++) {
        planar[channel * plane + pixel] = normalizedData[pixel * 3 + channel];
      }
    }
    return planar;
  }, [normalizedData, layout]);

  const value: ImageLabContextValue = {
    src,
    name,
    provenance,
    image,
    width: image?.naturalWidth ?? 0,
    height: image?.naturalHeight ?? 0,
    originalData,
    resizedData,
    normalizedData,
    modelData,
    error,
    loading,
    loadFile,
    selectSample,
    flip,
    setFlip,
    normalize,
    setNormalize,
    layout,
    setLayout,
    batchSize,
    setBatchSize,
  };
  return (
    <ImageLabContext.Provider value={value}>
      {children}
    </ImageLabContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useImageLab() {
  const context = useContext(ImageLabContext);
  if (!context)
    throw new Error("useImageLab must be used inside ImageLabProvider.");
  return context;
}
