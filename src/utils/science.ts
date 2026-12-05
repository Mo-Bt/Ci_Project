export interface ConvolutionResult {
  output: number[][];
  operations: { row: number; col: number; terms: number[]; sum: number }[];
  outputSize: number;
}

export function outputSize(
  inputSize: number,
  kernelSize: number,
  stride: number,
  padding: number,
): number {
  if (stride < 1) throw new Error("Stride must be at least 1.");
  return Math.floor((inputSize + 2 * padding - kernelSize) / stride) + 1;
}

export function convolve2d(
  input: number[][],
  kernel: number[][],
  stride = 1,
  padding = 0,
): ConvolutionResult {
  const size = outputSize(input.length, kernel.length, stride, padding);
  if (size < 1)
    throw new Error("Kernel and padding produce an empty feature map.");
  const padded = Array.from({ length: input.length + padding * 2 }, (_, row) =>
    Array.from({ length: input[0].length + padding * 2 }, (_, col) => {
      const sourceRow = row - padding;
      const sourceCol = col - padding;
      return sourceRow >= 0 &&
        sourceCol >= 0 &&
        sourceRow < input.length &&
        sourceCol < input[0].length
        ? input[sourceRow][sourceCol]
        : 0;
    }),
  );
  const output: number[][] = [];
  const operations: ConvolutionResult["operations"] = [];
  for (let row = 0; row < size; row++) {
    output[row] = [];
    for (let col = 0; col < size; col++) {
      const terms: number[] = [];
      let sum = 0;
      for (let kr = 0; kr < kernel.length; kr++) {
        for (let kc = 0; kc < kernel[0].length; kc++) {
          const product =
            padded[row * stride + kr][col * stride + kc] * kernel[kr][kc];
          terms.push(product);
          sum += product;
        }
      }
      output[row][col] = sum;
      operations.push({ row, col, terms, sum });
    }
  }
  return { output, operations, outputSize: size };
}

export function convolution2d(
  input: Float32Array | number[],
  inputSize: number,
  kernel: number[],
  kernelSize: number,
  padding: number,
  stride: number,
): Float32Array {
  const size = outputSize(inputSize, kernelSize, stride, padding);
  if (size < 1 || kernel.length !== kernelSize * kernelSize) {
    throw new Error("Convolution geometry or kernel length is invalid.");
  }
  const output = new Float32Array(size * size);
  for (let outY = 0; outY < size; outY++) {
    for (let outX = 0; outX < size; outX++) {
      let sum = 0;
      for (let kernelY = 0; kernelY < kernelSize; kernelY++) {
        for (let kernelX = 0; kernelX < kernelSize; kernelX++) {
          const inputX = outX * stride - padding + kernelX;
          const inputY = outY * stride - padding + kernelY;
          const inside =
            inputX >= 0 &&
            inputY >= 0 &&
            inputX < inputSize &&
            inputY < inputSize;
          const value = inside ? input[inputY * inputSize + inputX] : 0;
          sum += value * kernel[kernelY * kernelSize + kernelX];
        }
      }
      output[outY * size + outX] = sum;
    }
  }
  return output;
}

export function binaryCrossEntropy(target: number, prediction: number): number {
  if (target !== 0 && target !== 1)
    throw new Error("BCE target must be 0 or 1.");
  const p = Math.min(1 - 1e-12, Math.max(1e-12, prediction));
  return -(target * Math.log(p) + (1 - target) * Math.log(1 - p));
}

export function gaussianKl(mean: number, logVariance: number): number {
  const value = -0.5 * (1 + logVariance - mean * mean - Math.exp(logVariance));
  return value === 0 ? 0 : value;
}

export function gaussianPdf(x: number, mean: number, variance: number): number {
  return (
    Math.exp((-0.5 * (x - mean) ** 2) / variance) /
    Math.sqrt(2 * Math.PI * variance)
  );
}

export function interpolate(a: number[], b: number[], t: number): number[] {
  if (a.length !== b.length)
    throw new Error("Latent vectors must have equal dimensions.");
  if (t < 0 || t > 1) throw new Error("Interpolation t must be in [0, 1].");
  return a.map((value, index) => (1 - t) * value + t * b[index]);
}

export function warmupBeta(
  step: number,
  totalSteps: number,
  targetBeta: number,
  enabled: boolean,
): number {
  if (!enabled) return targetBeta;
  const warmupSteps = Math.max(1, Math.round(totalSteps * 0.2));
  return targetBeta * Math.min(1, Math.max(0, step) / warmupSteps);
}

export function formatNumber(value: number, digits = 0): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);
}

export function formatMetric(value: number | null, digits = 3): string {
  return value === null ? "—" : value.toFixed(digits);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
