import { lazy, Suspense } from "react";
import { AppShell } from "./components/shell/AppShell";
import { ChapterMarker } from "./components/shell/ChapterMarker";
import { ResearchSnapshot } from "./components/ResearchSnapshot";
import {
  Hero,
  PipelineSection,
  DatasetSection,
  Footer,
} from "./components/sections/Overview";
import { ImageLabSections } from "./components/labs/ImageExplorer";

const ArchitectureSection = lazy(() =>
  import("./components/sections/Model").then((module) => ({
    default: module.ArchitectureSection,
  })),
);
const MathSection = lazy(() =>
  import("./components/sections/Model").then((module) => ({
    default: module.MathSection,
  })),
);
const TrainingSection = lazy(() =>
  import("./components/sections/Model").then((module) => ({
    default: module.TrainingSection,
  })),
);
const ExperimentsSection = lazy(() =>
  import("./components/sections/Latent").then((module) => ({
    default: module.ExperimentsSection,
  })),
);
const LatentSpaceSection = lazy(() =>
  import("./components/sections/Latent").then((module) => ({
    default: module.LatentSpaceSection,
  })),
);
const TraversalSection = lazy(() =>
  import("./components/sections/Latent").then((module) => ({
    default: module.TraversalSection,
  })),
);
const InterpolationSection = lazy(() =>
  import("./components/sections/Latent").then((module) => ({
    default: module.InterpolationSection,
  })),
);
const ClassificationSection = lazy(() =>
  import("./components/sections/Classification").then((module) => ({
    default: module.ClassificationSection,
  })),
);
const ClassificationDemoSection = lazy(() =>
  import("./components/sections/Classification").then((module) => ({
    default: module.ClassificationDemoSection,
  })),
);
const LabelEfficiencySection = lazy(() =>
  import("./components/sections/Classification").then((module) => ({
    default: module.LabelEfficiencySection,
  })),
);
const EvaluationSection = lazy(() =>
  import("./components/sections/Classification").then((module) => ({
    default: module.EvaluationSection,
  })),
);
const CoverageSection = lazy(() =>
  import("./components/sections/Review").then((module) => ({
    default: module.CoverageSection,
  })),
);
const CodeSection = lazy(() =>
  import("./components/sections/Review").then((module) => ({
    default: module.CodeSection,
  })),
);
const GlossarySection = lazy(() =>
  import("./components/sections/Review").then((module) => ({
    default: module.GlossarySection,
  })),
);

function SectionFallback() {
  return (
    <div className="section-loading" aria-live="polite">
      <span className="spinner" />
      <span>Loading interactive section…</span>
    </div>
  );
}

export default function App() {
  return (
    <AppShell>
      <Hero />
      <ResearchSnapshot />
      <ChapterMarker chapter="frame" />
      <PipelineSection />
      <DatasetSection />
      <ChapterMarker chapter="learn" />
      <ImageLabSections />
      <Suspense fallback={<SectionFallback />}>
        <ArchitectureSection />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <MathSection />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <TrainingSection />
      </Suspense>
      <ChapterMarker chapter="analyze" />
      <Suspense fallback={<SectionFallback />}>
        <ExperimentsSection />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <LatentSpaceSection />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <TraversalSection />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <InterpolationSection />
      </Suspense>
      <ChapterMarker chapter="classify" />
      <Suspense fallback={<SectionFallback />}>
        <ClassificationSection />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <ClassificationDemoSection />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <LabelEfficiencySection />
      </Suspense>
      <ChapterMarker chapter="verify" />
      <Suspense fallback={<SectionFallback />}>
        <EvaluationSection />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <CoverageSection />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <CodeSection />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <GlossarySection />
      </Suspense>
      <Footer />
    </AppShell>
  );
}
