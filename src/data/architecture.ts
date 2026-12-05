export interface PipelineStage {
  id: string;
  index: string;
  title: string;
  short: string;
  input: string;
  output: string;
  why: string;
  evidence: string;
  target: string;
}

export const pipelineStages: PipelineStage[] = [
  { id: 'imagenet', index: '01', title: 'ImageNet subset', short: 'Source', input: 'Ten assigned ILSVRC-2012 classes', output: 'Raw class images', why: 'Defines a controlled ten-class problem with official TEST images.', evidence: 'PDF p.2; class list in notebook cell 4', target: 'dataset' },
  { id: 'prepare', index: '02', title: 'Dataset preparation', short: 'Prepare', input: 'Raw images', output: '64×64 RGB uint8 arrays + split indices', why: 'Makes the data reproducible, compact and safe to load on a T4.', evidence: 'Notebook cells 6–7; builder itself unavailable', target: 'dataset' },
  { id: 'splits', index: '03', title: 'TRAIN / VAL / TEST', short: 'Split', input: '13,318 indexed samples', output: '11,536 / 1,282 / 500', why: 'Separates fitting, model selection and final evaluation.', evidence: 'Notebook cells 6–7, 54; PDF p.2', target: 'dataset' },
  { id: 'preprocess', index: '04', title: 'Image preprocessing', short: 'Transform', input: 'NHWC uint8 image batch', output: 'NCHW float32 tensor in [0,1]', why: 'Matches PyTorch convolution layout and stabilizes optimization.', evidence: 'Notebook cells 4–5', target: 'preprocessing' },
  { id: 'vae', index: '05', title: 'Convolutional VAE', short: 'Learn', input: 'Image tensor', output: 'Reconstruction, μ, log-variance', why: 'Learns a probabilistic compact representation without labels.', evidence: 'Notebook cells 4–5, 13', target: 'architecture' },
  { id: 'latents', index: '06', title: 'Latent representations', short: 'Encode', input: 'Selected VAE encoder', output: '128-D posterior means μ', why: 'Provides deterministic features for analysis and classification.', evidence: 'Notebook cells 24, 32, 58', target: 'latent-space' },
  { id: 'analysis', index: '07', title: 'Latent space analysis', short: 'Inspect', input: 'VAL latent means', output: 't-SNE/UMAP, traversals, interpolations', why: 'Reveals structure, active directions and class overlap.', evidence: 'Notebook cells 25–48, 65', target: 'latent-space' },
  { id: 'classification', index: '08', title: 'Classification', short: 'Classify', input: 'Images or frozen μ features', output: 'Ten-class predictions', why: 'Tests whether unsupervised representations contain useful semantic information.', evidence: 'Notebook cells 56–62', target: 'classification' },
  { id: 'evaluation', index: '09', title: 'Evaluation & comparison', short: 'Compare', input: 'VAL-selected models', output: 'TEST metrics and confusion matrix', why: 'Quantifies quality, label efficiency and computational cost.', evidence: 'Notebook cells 62–64', target: 'evaluation' },
];

export interface ArchBlock {
  id: string;
  kind: 'encoder' | 'head' | 'decoder';
  title: string;
  subtitle: string;
  input: string;
  output: string;
  params: number;
  purpose: string;
  math: string;
  codeId: string;
  color: string;
}

export const encoderBlocks: ArchBlock[] = [
  { id: 'input', kind: 'encoder', title: 'Input image', subtitle: 'uint8 → float32', input: '(N, 64, 64, 3)', output: '(N, 3, 64, 64)', params: 0, purpose: 'Provide the RGB image in the channel-first layout expected by Conv2d.', math: 'x_{n,c,h,w}=pixel/255', codeId: 'tensor-conversion', color: '#4aa8ff' },
  { id: 'enc1', kind: 'encoder', title: 'Stage 1', subtitle: 'Conv 4×4 s2 → BN → LeakyReLU → ResBlock', input: '(N, 3, 64, 64)', output: '(N, 64, 32, 32)', params: 77376, purpose: 'Detect low-level edges and colors while halving spatial resolution.', math: 'H_{out}=\\lfloor(64+2-4)/2\\rfloor+1=32', codeId: 'encoder', color: '#38bdf8' },
  { id: 'enc2', kind: 'encoder', title: 'Stage 2', subtitle: 'Conv 4×4 s2 → BN → LeakyReLU → ResBlock', input: '(N, 64, 32, 32)', output: '(N, 128, 16, 16)', params: 427136, purpose: 'Combine local cues into richer texture and shape features.', math: '32 \\rightarrow 16', codeId: 'encoder', color: '#22d3ee' },
  { id: 'enc3', kind: 'encoder', title: 'Stage 3', subtitle: 'Conv 4×4 s2 → BN → LeakyReLU → ResBlock', input: '(N, 128, 16, 16)', output: '(N, 256, 8, 8)', params: 1706240, purpose: 'Build mid-level spatial features with a larger effective receptive field.', math: '16 \\rightarrow 8', codeId: 'encoder', color: '#a78bfa' },
  { id: 'enc4', kind: 'encoder', title: 'Stage 4', subtitle: 'Conv 4×4 s2 → BN → LeakyReLU → ResBlock', input: '(N, 256, 8, 8)', output: '(N, 512, 4, 4)', params: 6820352, purpose: 'Produce a compact spatial feature hierarchy before distribution heads.', math: '8 \\rightarrow 4', codeId: 'encoder', color: '#c084fc' },
  { id: 'flatten', kind: 'head', title: 'Flatten', subtitle: 'Spatial features → vector', input: '(N, 512, 4, 4)', output: '(N, 8192)', params: 0, purpose: 'Prepare the feature map for fully connected posterior heads.', math: '512\\times4\\times4=8192', codeId: 'encoder', color: '#e879f9' },
  { id: 'mu', kind: 'head', title: 'Mean head μ', subtitle: 'Linear 8192 → 128', input: '(N, 8192)', output: '(N, 128)', params: 1048704, purpose: 'Predict the center of the diagonal Gaussian posterior.', math: '\\mu=W_\\mu h+b_\\mu', codeId: 'encoder', color: '#f0abfc' },
  { id: 'logvar', kind: 'head', title: 'Log-variance head ℓ', subtitle: 'Linear 8192 → 128, clamp [−10,10]', input: '(N, 8192)', output: '(N, 128)', params: 1048704, purpose: 'Predict positive variance indirectly and bound extreme values.', math: '\\ell=\\operatorname{clip}(W_\\ell h+b_\\ell,-10,10)', codeId: 'encoder', color: '#f472b6' },
];

export const decoderBlocks: ArchBlock[] = [
  { id: 'z', kind: 'decoder', title: 'Latent sample z', subtitle: 'Reparameterized posterior draw', input: 'μ, ℓ, ε', output: '(N, 128)', params: 0, purpose: 'Supply a differentiable stochastic code to the decoder.', math: 'z=\\mu+e^{\\ell/2}\\odot\\epsilon', codeId: 'reparameterize', color: '#c084fc' },
  { id: 'dfc', kind: 'decoder', title: 'Decoder projection', subtitle: 'Linear 128 → 8192 + Unflatten', input: '(N, 128)', output: '(N, 512, 4, 4)', params: 1056768, purpose: 'Expand the latent code into a spatial feature tensor.', math: 'h=W_z z+b_z', codeId: 'decoder', color: '#a78bfa' },
  { id: 'dec1', kind: 'decoder', title: 'Upsample + Stage 1', subtitle: 'NN 2× → Conv 512→256 → ResBlock', input: '(N, 512, 4, 4)', output: '(N, 256, 8, 8)', params: 2361600, purpose: 'Increase spatial resolution and reduce channel depth.', math: '4 \\rightarrow 8', codeId: 'decoder', color: '#818cf8' },
  { id: 'dec2', kind: 'decoder', title: 'Upsample + Stage 2', subtitle: 'NN 2× → Conv 256→128 → ResBlock', input: '(N, 256, 8, 8)', output: '(N, 128, 16, 16)', params: 590976, purpose: 'Refine mid-level structure while expanding the spatial grid.', math: '8 \\rightarrow 16', codeId: 'decoder', color: '#60a5fa' },
  { id: 'dec3', kind: 'decoder', title: 'Upsample + Stage 3', subtitle: 'NN 2× → Conv 128→64 → ResBlock', input: '(N, 128, 16, 16)', output: '(N, 64, 32, 32)', params: 148032, purpose: 'Recover finer spatial detail near the output resolution.', math: '16 \\rightarrow 32', codeId: 'decoder', color: '#38bdf8' },
  { id: 'output', kind: 'decoder', title: 'RGB reconstruction', subtitle: 'NN 2× → Conv 64→3 → Sigmoid', input: '(N, 64, 32, 32)', output: '(N, 3, 64, 64)', params: 1731, purpose: 'Produce channel probabilities compatible with BCE targets in [0,1].', math: '\\hat{x}=\\sigma(Wx+b)', codeId: 'decoder', color: '#4aa8ff' },
];
