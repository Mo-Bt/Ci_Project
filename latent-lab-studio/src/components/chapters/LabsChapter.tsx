import { ImageLabProvider } from '../../context/ImageLabProvider';
import { SectionHeader } from '../ui/primitives';
import { VisionWorkbenchBar } from '../labs/VisionWorkbenchBar';
import { PixelInspectorLab } from '../labs/PixelInspectorLab';
import { PreprocessingLab } from '../labs/PreprocessingLab';
import { ConvolutionLab } from '../labs/ConvolutionLab';

export function LabsChapter() {
  return (
    <ImageLabProvider>
      <div className="chapter-sections">
        <section id="pixel-lab" className="section-block stack-md">
          <SectionHeader
            id="pixel-lab"
            number="04"
            eyebrow="Vision Workbench · Pixel Loupe"
            title="Inspect every pixel, channel, and tensor coordinate."
            description="Select a recorded notebook sample or drop your own local image. Everything executes locally in your browser via Canvas 2D and Float32Array."
          />
          <VisionWorkbenchBar />
          <PixelInspectorLab />
        </section>

        <section id="preprocessing" className="section-block stack-md">
          <SectionHeader
            id="preprocessing"
            number="05"
            eyebrow="Preprocessing Pipeline"
            title="The exact path into PyTorch."
            description="Inspect how uint8 NHWC images become [N, 3, 64, 64] float32 tensors in [0, 1], and preview horizontal flip augmentation."
          />
          <PreprocessingLab />
        </section>

        <section id="convolution" className="section-block stack-md">
          <SectionHeader
            id="convolution"
            number="06"
            eyebrow="2D Convolution Playground"
            title="Slide the kernel. Watch the dot product."
            description="Edit filter weights, stride, and zero padding on a live crop from your active image, or animate the receptive window step by step."
          />
          <ConvolutionLab />
        </section>
      </div>
    </ImageLabProvider>
  );
}
