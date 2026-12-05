import { ArrowRight, BookOpen, EyeOff, Gauge, Sparkles } from 'lucide-react';
import { classifierMetrics, project, vaeRuns } from '../data/project';

const linearProbe = classifierMetrics.find((item) => item.method === 'linear_probe' && item.labels === 100)!;
const fineTuned = classifierMetrics.find((item) => item.method === 'finetuned_encoder' && item.labels === 100)!;
const supervised = classifierMetrics.find((item) => item.method === 'supervised_baseline' && item.labels === 100)!;
const selectedVae = vaeRuns.find((item) => item.selected)!;

export function ResearchSnapshot() {
  return (
    <section className="research-snapshot" aria-labelledby="research-snapshot-title">
      <div className="container">
        <div className="snapshot-heading">
          <div>
            <div className="eyebrow"><span className="section-number">READ THIS FIRST</span> THE RESULT IN 30 SECONDS</div>
            <h2 id="research-snapshot-title">What did the experiment <span className="gradient-text">actually show?</span></h2>
          </div>
          <p>Three conclusions to keep in mind while exploring the labs. Every number below comes from the recorded project results, not a live model run.</p>
        </div>
        <div className="snapshot-grid">
          <article className="snapshot-card snapshot-primary">
            <div className="snapshot-card-top"><span>01 / REPRESENTATION SIGNAL</span><Sparkles size={17} /></div>
            <strong className="snapshot-number">{linearProbe.testF1.toFixed(3)}</strong>
            <h3>Useful signal, limited separation</h3>
            <p>The frozen VAE encoder's linear probe reaches this TEST macro-F1. The latent representation contains measurable class information, but it is not enough to match supervised learning.</p>
            <a href="#classification">Inspect encoder comparisons <ArrowRight size={14} /></a>
          </article>
          <article className="snapshot-card">
            <div className="snapshot-card-top"><span>02 / THE COMPARISON</span><Gauge size={17} /></div>
            <div className="snapshot-comparison"><div><strong>{fineTuned.testF1.toFixed(3)}</strong><span>VAE fine-tuned</span></div><i>vs</i><div><strong>{supervised.testF1.toFixed(3)}</strong><span>Supervised baseline</span></div></div>
            <h3>Pretraining did not win here</h3>
            <p>At 100% labels, fine-tuning the VAE encoder remains below the same-architecture supervised baseline on TEST macro-F1.</p>
            <a href="#classification">See the measured comparison <ArrowRight size={14} /></a>
          </article>
          <article className="snapshot-card">
            <div className="snapshot-card-top"><span>03 / AN IMPORTANT LIMIT</span><EyeOff size={17} /></div>
            <div className="snapshot-limit"><BookOpen size={22} /><strong>No verified checkpoint</strong></div>
            <h3>Interactive does not mean live inference</h3>
            <p>Image and tensor labs run locally. The trained VAE/classifier forward pass is not available because no usable, hash-verified checkpoint is included.</p>
            <a href="#classification-demo">Understand the demo boundary <ArrowRight size={14} /></a>
          </article>
        </div>
        <div className="snapshot-foot">
          <span><strong>Selected VAE:</strong> {selectedVae.latentDim}-D baseline · 50 epochs · {selectedVae.params.toLocaleString('en-US')} parameters</span>
          <span><strong>Selection:</strong> {project.selectionCriterion}</span>
          <a href="#experiments">Explore all six runs <ArrowRight size={14} /></a>
        </div>
      </div>
    </section>
  );
}
