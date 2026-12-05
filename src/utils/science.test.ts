import { describe, expect, it } from "vitest";
import {
  binaryCrossEntropy,
  convolution2d,
  convolve2d,
  gaussianKl,
  interpolate,
  outputSize,
  warmupBeta,
} from "./science";

describe("scientific computations", () => {
  it("computes the convolution output dimension", () => {
    expect(outputSize(5, 3, 1, 0)).toBe(3);
    expect(outputSize(64, 4, 2, 1)).toBe(32);
    expect(outputSize(5, 3, 2, 1)).toBe(3);
  });

  it("slides a kernel and reports every multiplication", () => {
    const result = convolve2d(
      [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ],
      [
        [1, 0],
        [0, -1],
      ],
    );
    expect(result.output).toEqual([
      [-4, -4],
      [-4, -4],
    ]);
    expect(result.operations).toHaveLength(4);
    expect(result.operations[0].terms).toEqual([1, 0, 0, -5]);
  });

  it("pads with zeros", () => {
    expect(
      convolve2d(
        [
          [1, 2],
          [3, 4],
        ],
        [
          [1, 1],
          [1, 1],
        ],
        1,
        1,
      ).output,
    ).toEqual([
      [1, 3, 2],
      [4, 10, 6],
      [3, 7, 4],
    ]);
  });

  it("matches the browser float32 convolution implementation", () => {
    const input = new Float32Array([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const result = convolution2d(input, 3, [1, 0, 0, -1], 2, 0, 1);
    expect(Array.from(result)).toEqual([-4, -4, -4, -4]);
    expect(Array.from(convolution2d(input, 3, [1, 1, 1, 1], 2, 1, 1))).toEqual([
      1, 3, 5, 3, 5, 12, 16, 9, 11, 24, 28, 15, 7, 15, 17, 9,
    ]);
    expect(() => convolution2d(input, 3, [1, 1], 2, 0, 1)).toThrow();
  });

  it("calculates BCE and Gaussian KL", () => {
    expect(binaryCrossEntropy(1, 0.8)).toBeCloseTo(0.22314, 4);
    expect(binaryCrossEntropy(0, 0.2)).toBeCloseTo(0.22314, 4);
    expect(gaussianKl(0, 0)).toBe(0);
    expect(gaussianKl(1, 0)).toBeCloseTo(0.5, 8);
  });

  it("interpolates vectors and validates t", () => {
    expect(interpolate([2, 4], [6, 8], 0.25)).toEqual([3, 5]);
    expect(() => interpolate([1], [1], 1.1)).toThrow();
  });

  it("uses the project 20% warm-up convention", () => {
    expect(warmupBeta(0, 4500, 1, true)).toBe(0);
    expect(warmupBeta(450, 4500, 1, true)).toBe(0.5);
    expect(warmupBeta(900, 4500, 1, true)).toBe(1);
    expect(warmupBeta(100, 4500, 4, false)).toBe(4);
  });
});
