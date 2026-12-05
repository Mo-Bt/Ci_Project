import { lazy, Suspense } from 'react';
import { Navigation, Hero, PipelineSection, DatasetSection, Footer } from './components/sections/Overview';
import { ImageLabSections } from './components/labs/ImageExplorer';
import { CommandPalette } from './components/CommandPalette';
import { ResearchSnapshot } from './components/ResearchSnapshot';

const ArchitectureSection = lazy(() => import('./components/sections/Model').then((module) => ({ default: module.ArchitectureSection })));
const MathSection = lazy(() => import('./components/sections/Model').then((module) => ({ default: module.MathSection })));
const TrainingSection = lazy(() => import('./components/sections/Model').then((module) => ({ default: module.TrainingSection })));
const ExperimentsSection = lazy(() => import('./components/sections/Latent').then((module) => ({ default: module.ExperimentsSection })));
const LatentSpaceSection = lazy(() => import('./components/sections/Latent').then((module) => ({ default: module.LatentSpaceSection })));
const TraversalSection = lazy(() => import('./components/sections/Latent').then((module) => ({ default: module.TraversalSection })));
const InterpolationSection = lazy(() => import('./components/sections/Latent').then((module) => ({ default: module.InterpolationSection })));
const ClassificationSection = lazy(() => import('./components/sections/Classification').then((module) => ({ default: module.ClassificationSection })));
const ClassificationDemoSection = lazy(() => import('./components/sections/Classification').then((module) => ({ default: module.ClassificationDemoSection })));
const LabelEfficiencySection = lazy(() => import('./components/sections/Classification').then((module) => ({ default: module.LabelEfficiencySection })));
const EvaluationSection = lazy(() => import('./components/sections/Classification').then((module) => ({ default: module.EvaluationSection })));
const CoverageSection = lazy(() => import('./components/sections/Review').then((module) => ({ default: module.CoverageSection })));
const CodeSection = lazy(() => import('./components/sections/Review').then((module) => ({ default: module.CodeSection })));
const GlossarySection = lazy(() => import('./components/sections/Review').then((module) => ({ default: module.GlossarySection })));

function SectionFallback() {
  return <div className="section-loading" aria-live="polite"><span className="spinner" /><span>Loading interactive section…</span></div>;
}

export default function App() {
  return <>
    <Navigation />
    <CommandPalette />
    <main id="main-content">
      <Hero />
      <ResearchSnapshot />
      <PipelineSection />
      <DatasetSection />
      <ImageLabSections />
      <Suspense fallback={<SectionFallback />}><ArchitectureSection /></Suspense>
      <Suspense fallback={<SectionFallback />}><MathSection /></Suspense>
      <Suspense fallback={<SectionFallback />}><TrainingSection /></Suspense>
      <Suspense fallback={<SectionFallback />}><ExperimentsSection /></Suspense>
      <Suspense fallback={<SectionFallback />}><LatentSpaceSection /></Suspense>
      <Suspense fallback={<SectionFallback />}><TraversalSection /></Suspense>
      <Suspense fallback={<SectionFallback />}><InterpolationSection /></Suspense>
      <Suspense fallback={<SectionFallback />}><ClassificationSection /></Suspense>
      <Suspense fallback={<SectionFallback />}><ClassificationDemoSection /></Suspense>
      <Suspense fallback={<SectionFallback />}><LabelEfficiencySection /></Suspense>
      <Suspense fallback={<SectionFallback />}><EvaluationSection /></Suspense>
      <Suspense fallback={<SectionFallback />}><CoverageSection /></Suspense>
      <Suspense fallback={<SectionFallback />}><CodeSection /></Suspense>
      <Suspense fallback={<SectionFallback />}><GlossarySection /></Suspense>
    </main>
    <Footer />
  </>;
}
