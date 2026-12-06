import { useMemo, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, Image as ImageIcon, Network, ScanSearch, Target, X } from 'lucide-react';
import { classes, classifierMetrics, classifierMethods, confusionMatrix, confusionMeta } from '../../data/project';
import { hyperparameterTrials, type HyperparameterTrial } from '../../data/milestoneTables';
import { BarChart } from '../ui/Charts';
import {
  Callout,
  EvidenceBadge,
  FigureCard,
  MathFormula,
  SectionHeader,
  Segmented,
} from '../ui/primitives';

export function ClassificationChapter() {
  const [method, setMethod] = useState('finetuned_encoder');
  const [demoMode, setDemoMode] = useState<'recorded' | 'limits'>('recorded');
  const [trueClass, setTrueClass] = useState(8);
  const [predictedClass, setPredictedClass] = useState(5);

  const [labelsBudget, setLabelsBudget] = useState<10 | 100>(10);
  const [budgetMethod, setBudgetMethod] = useState('finetuned_encoder');
  const [trialFilter, setTrialFilter] = useState<'all' | HyperparameterTrial['method']>('all');

  const [rowIdx, setRowIdx] = useState(8);
  const [colIdx, setColIdx] = useState(5);
  const [normalizeCm, setNormalizeCm] = useState(false);

  const currentMethod = classifierMethods.find((m) => m.method === method)!;
  const methodMetrics = classifierMetrics.filter((m) => m.method === method);
  const stages = [
    '64×64 Image',
    'Encoder',
    'μ · 128-D',
    currentMethod.method.includes('probe')
      ? 'Frozen Head'
      : currentMethod.method === 'pretrained_reference'
      ? 'ResNet Head'
      : 'Classifier Head',
    '10 Logits',
  ];

  // Demo precision/recall/F1
  const demoRow = confusionMatrix[trueClass];
  const demoCol = confusionMatrix.map((r) => r[predictedClass]);
  const tp = confusionMatrix[predictedClass][predictedClass];
  const fp = demoCol.reduce((s, v, i) => s + (i === predictedClass ? 0 : v), 0);
  const fn = demoRow.reduce((s, v, i) => s + (i === trueClass ? 0 : v), 0);
  const precision = tp / (tp + fp || 1);
  const recall = tp / (tp + fn || 1);
  const f1 = (2 * precision * recall) / (precision + recall || 1);
  const selectedCount = demoRow[predictedClass];

  // Label efficiency
  const budgetMetrics = classifierMetrics.filter((m) => m.method === budgetMethod);
  const lowMetric = budgetMetrics.find((m) => m.labels === labelsBudget)!;
  const highMetric = budgetMetrics.find((m) => m.labels === (labelsBudget === 10 ? 100 : 10))!;
  const labelCounts: Record<number, number> = { 10: 1154, 100: 11536 };
  const budgetDelta = highMetric.testAcc - lowMetric.testAcc;

  // Evaluation confusion matrix
  const cmRowTotal = confusionMatrix[rowIdx].reduce((s, v) => s + v, 0);
  const cmColTotal = confusionMatrix.reduce((s, r) => s + r[colIdx], 0);
  const cmSelected = confusionMatrix[rowIdx][colIdx];
  const cmCorrect = confusionMatrix.reduce((s, r, i) => s + r[i], 0);
  const topErrors = useMemo(
    () =>
      confusionMatrix
        .flatMap((row, t) => row.map((count, p) => ({ t, p, count })))
        .filter((x) => x.t !== x.p)
        .sort((a, b) => b.count - a.count)
        .slice(0, 6),
    [],
  );

  return (
    <div className="chapter-sections">
      {/* SECTION 14: ENCODER COMPARISON */}
      <section id="classification" className="section-block stack-md">
        <SectionHeader
          id="classification"
          number="14"
          eyebrow="Downstream Classification"
          title="Does unsupervised VAE pretraining transfer?"
          description="Compare frozen linear/MLP probes, end-to-end fine-tuning, random-init supervised baseline, and ImageNet-pretrained ResNet-18."
        />

        <div className="row-wrap" role="tablist" aria-label="Classification methods">
          {classifierMethods.map((item) => (
            <button
              key={item.method}
              type="button"
              role="tab"
              aria-selected={method === item.method}
              className={`btn ${method === item.method ? 'primary' : ''}`}
              onClick={() => setMethod(item.method)}
            >
              <span className="class-dot" style={{ backgroundColor: item.color }} />
              <span>{item.title}</span>
            </button>
          ))}
        </div>

        <div className="grid-2">
          <div className="card card-elevated stack-md">
            <div className="spread">
              <span className="evidence-badge info">Selected Method</span>
              <EvidenceBadge kind="actual">Cells 45–48 · Deferred TEST</EvidenceBadge>
            </div>
            <h3>{currentMethod.title}</h3>
            <p>{currentMethod.note}</p>

            <div className="row-wrap" style={{ gap: 8 }}>
              {stages.map((st, idx) => (
                <div key={st} className="row-wrap" style={{ gap: 6 }}>
                  <span className="evidence-badge info" style={{ borderRadius: 10 }}>
                    {idx === 0 ? <ImageIcon size={14} /> : idx === 4 ? <Target size={14} /> : <Network size={14} />}
                    <span>{st}</span>
                  </span>
                  {idx < stages.length - 1 && <ArrowRight size={14} className="muted" />}
                </div>
              ))}
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <tbody>
                  <tr>
                    <td>Initialization</td>
                    <td>{currentMethod.init}</td>
                  </tr>
                  <tr>
                    <td>Representation</td>
                    <td>{currentMethod.representation}</td>
                  </tr>
                  <tr>
                    <td>Trainable Params</td>
                    <td className="mono">{currentMethod.trainable}</td>
                  </tr>
                  <tr>
                    <td>Loss</td>
                    <td>{currentMethod.loss}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card stack-md">
            <div>
              <h3>Measured TEST Accuracy (3 seeds)</h3>
              <p className="caption">Mean ± standard deviation across seeds 0, 1, 2</p>
            </div>
            <BarChart
              data={methodMetrics.map((m) => ({
                label: `${m.labels}% labels`,
                value: m.testAcc,
                error: m.testAccStd,
                color: currentMethod.color,
                sublabel: `F1 ${m.testF1.toFixed(3)}`,
              }))}
              yLabel="TEST Accuracy"
              yMax={1}
              height={310}
              yFormat={(v) => v.toFixed(2)}
            />
          </div>
        </div>
      </section>

      {/* SECTION 15: DECISION EXPLORER */}
      <section id="classification-demo" className="section-block stack-md">
        <SectionHeader
          id="classification-demo"
          number="15"
          eyebrow="Decision Explorer"
          title="Inspect recorded TEST decisions — not a pretend model."
          description="Replay aggregate confusion counts from the top project classifier and understand why live checkpoint inference is intentionally omitted."
          actions={
            <EvidenceBadge kind="actual">
              {confusionMeta.method} · {confusionMeta.labels}% · seed {confusionMeta.seed}
            </EvidenceBadge>
          }
        />

        <Segmented
          label="Decision explorer mode"
          value={demoMode}
          onChange={setDemoMode}
          options={[
            { value: 'recorded', label: 'Recorded Decision Explorer' },
            { value: 'limits', label: 'Why Live Inference is Disabled' },
          ]}
        />

        {demoMode === 'recorded' ? (
          <div className="grid-2">
            <div className="card stack-md">
              <div className="spread">
                <h3>Select True → Predicted Pair</h3>
                <ScanSearch size={20} className="accent" />
              </div>
              <div>
                <label className="field-label" htmlFor="demo-true-cls">
                  True Class (Matrix Row)
                </label>
                <select
                  id="demo-true-cls"
                  className="select"
                  value={trueClass}
                  onChange={(e) => setTrueClass(Number(e.target.value))}
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id} · {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="demo-pred-cls">
                  Predicted Class (Matrix Column)
                </label>
                <select
                  id="demo-pred-cls"
                  className="select"
                  value={predictedClass}
                  onChange={(e) => setPredictedClass(Number(e.target.value))}
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id} · {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="card" style={{ padding: 18, background: 'var(--bg-elevated)', textAlign: 'center' }}>
                <span className="field-label">Recorded TEST Samples</span>
                <div className="stat-value accent">
                  {selectedCount} / {demoRow.reduce((a, b) => a + b, 0)}
                </div>
                <p className="caption" style={{ marginTop: 6 }}>
                  {classes[trueClass].name} predicted as {classes[predictedClass].name}
                </p>
              </div>
            </div>

            <div className="card card-elevated stack-md">
              <h3>Derived Class Metrics ({classes[predictedClass].name})</h3>
              <div className="grid-3">
                <div className="card" style={{ padding: 14 }}>
                  <span className="field-label">Precision</span>
                  <strong className="stat-value" style={{ fontSize: '1.5rem' }}>
                    {precision.toFixed(3)}
                  </strong>
                </div>
                <div className="card" style={{ padding: 14 }}>
                  <span className="field-label">Recall</span>
                  <strong className="stat-value" style={{ fontSize: '1.5rem' }}>
                    {recall.toFixed(3)}
                  </strong>
                </div>
                <div className="card" style={{ padding: 14 }}>
                  <span className="field-label">F1 Score</span>
                  <strong className="stat-value green" style={{ fontSize: '1.5rem' }}>
                    {f1.toFixed(3)}
                  </strong>
                </div>
              </div>
              <MathFormula
                formula={`P = \\frac{${tp}}{${tp}+${fp}} = ${precision.toFixed(3)},\\quad R = \\frac{${tp}}{${tp}+${fn}} = ${recall.toFixed(3)}`}
                display
              />
            </div>
          </div>
        ) : (
          <div className="grid-2">
            <div className="card stack-md">
              <h3>What runs locally in your browser</h3>
              <div className="stack-md" style={{ gap: 10 }}>
                <div className="row-wrap">
                  <CheckCircle2 size={18} className="green" />
                  <span>Canvas 2D resizing & RGB channel decomposition</span>
                </div>
                <div className="row-wrap">
                  <CheckCircle2 size={18} className="green" />
                  <span>Float32 NCHW/NHWC memory layout conversion</span>
                </div>
                <div className="row-wrap">
                  <CheckCircle2 size={18} className="green" />
                  <span>Exact 2D cross-correlation & ELBO arithmetic</span>
                </div>
              </div>
            </div>
            <div className="card stack-md">
              <h3>Why live prediction is not simulated</h3>
              <div className="stack-md" style={{ gap: 10 }}>
                <div className="row-wrap">
                  <X size={18} className="rose" />
                  <span>No hash-verified PyTorch checkpoint file is bundled</span>
                </div>
                <div className="row-wrap">
                  <X size={18} className="rose" />
                  <span>Never fabricates synthetic class probabilities for uploads</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* SECTION 16: LABEL EFFICIENCY */}
      <section id="label-efficiency" className="section-block stack-md">
        <SectionHeader
          id="label-efficiency"
          number="16"
          eyebrow="Label Efficiency Study"
          title="Measure the marginal value of labeled data."
          description="Compare 10% (1,154 stratified labels) against 100% (11,536 labels) across identical hyperparameters and random seeds."
        />

        <div className="card row-wrap" style={{ justifyContent: 'space-between' }}>
          <Segmented
            label="Label budget"
            value={labelsBudget}
            onChange={(val) => setLabelsBudget(val as 10 | 100)}
            options={[
              { value: 10, label: '10% · 1,154 labels' },
              { value: 100, label: '100% · 11,536 labels' },
            ]}
          />
          <select
            aria-label="Classifier method for label budget"
            className="select"
            style={{ width: 'auto', minWidth: 240 }}
            value={budgetMethod}
            onChange={(e) => setBudgetMethod(e.target.value)}
          >
            {classifierMethods
              .filter((m) => m.method !== 'pretrained_reference')
              .map((m) => (
                <option key={m.method} value={m.method}>
                  {m.title}
                </option>
              ))}
          </select>
        </div>

        <div className="grid-2">
          <div className="card">
            <BarChart
              data={budgetMetrics.map((m) => ({
                label: `${m.labels}% labels`,
                value: m.testAcc,
                error: m.testAccStd,
                color: m.labels === labelsBudget ? '#22d3ee' : '#38bdf8',
                sublabel: `${labelCounts[m.labels].toLocaleString()} labels`,
              }))}
              yLabel="TEST Accuracy"
              yMax={0.9}
              height={320}
              yFormat={(v) => v.toFixed(2)}
            />
          </div>

          <div className="card card-elevated stack-md">
            <h3>Budget Delta Summary</h3>
            <div className="grid-2">
              <div className="card" style={{ padding: 16 }}>
                <span className="field-label">{labelsBudget}% Budget</span>
                <strong className="stat-value accent">{lowMetric.testAcc.toFixed(3)}</strong>
                <span className="caption">± {lowMetric.testAccStd.toFixed(3)}</span>
              </div>
              <div className="card" style={{ padding: 16 }}>
                <span className="field-label">{highMetric.labels}% Budget</span>
                <strong className="stat-value">{highMetric.testAcc.toFixed(3)}</strong>
                <span className="caption">± {highMetric.testAccStd.toFixed(3)}</span>
              </div>
            </div>
            <Callout variant="success" title="10% Label Conclusion">
              At 10% labels (1,154 stratified), supervised training (0.450 ± 0.014 TEST acc / 0.449 F1) outperforms
              VAE fine-tuning (0.401 ± 0.007 acc / 0.398 F1). At 100% labels, both tie on VAL (0.725 F1).
            </Callout>
            <p className="caption">
              Accuracy change: {budgetDelta >= 0 ? '+' : ''}
              {(budgetDelta * 100).toFixed(2)} percentage points.
            </p>
          </div>
        </div>

        <FigureCard
          src="/assets/final12/label-efficiency.webp"
          alt="Label efficiency comparison across 10% and 100% label budgets"
          caption="Notebook Cell 50 (D11) output: 10% (1,154 stratified labels, 3 seeds) vs 100% (11,536 labels) with updated clean annotation layout."
        />
      </section>

      {/* SECTION 17: HYPERPARAMETER TRIALS */}
      <section id="hyperparameter-trials" className="section-block stack-md">
        <SectionHeader
          id="hyperparameter-trials"
          number="17"
          eyebrow="Tuning Protocol Compliance"
          title="All 15 recorded hyperparameter trials (≤ 8 per model)."
          description="CSE473 rules cap tuning at 8 trials per model on 100% labels and require reporting every trial. Frozen probes and end-to-end encoders were selected strictly by VAL macro-F1."
          actions={<EvidenceBadge kind="actual">Cells 45–46 · 15 trials</EvidenceBadge>}
        />

        <Segmented
          label="Filter trials by model"
          value={trialFilter}
          onChange={setTrialFilter}
          options={[
            { value: 'all', label: 'All (15)' },
            { value: 'linear_probe', label: 'Linear Probe (4/8)' },
            { value: 'mlp_probe', label: 'MLP Probe (4/8)' },
            { value: 'finetuned_encoder', label: 'Fine-Tuned (4/8)' },
            { value: 'supervised_baseline', label: 'Supervised (3/8)' },
          ]}
        />

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Model</th>
                <th>Trial</th>
                <th>Hyperparameters</th>
                <th>VAL Accuracy</th>
                <th>VAL Macro-F1</th>
                <th>Selection</th>
              </tr>
            </thead>
            <tbody>
              {hyperparameterTrials
                .filter((t) => trialFilter === 'all' || t.method === trialFilter)
                .map((t) => (
                  <tr key={`${t.method}-${t.trial}`} className={t.chosen ? 'highlight-row' : ''}>
                    <td>
                      <strong>{t.methodLabel}</strong>
                    </td>
                    <td className="mono">
                      {t.trial} / {t.maxTrials}
                    </td>
                    <td>
                      <code>{t.settings}</code>
                    </td>
                    <td className="mono">{t.valAcc.toFixed(3)}</td>
                    <td className="mono">{t.valF1.toFixed(3)}</td>
                    <td>
                      {t.chosen ? (
                        <span className="evidence-badge actual">
                          <Check size={14} />
                          <span>Chosen</span>
                        </span>
                      ) : (
                        <span className="caption">Tested</span>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 18: CONFUSION MATRIX & EVALUATION */}
      <section id="evaluation" className="section-block stack-md">
        <SectionHeader
          id="evaluation"
          number="18"
          eyebrow="Evaluation & Confusion Matrix"
          title="The final evidence, including its limits."
          description="Explore the interactive 10×10 TEST confusion matrix for the VAL-locked best project model (Supervised baseline · 100% labels · seed 0)."
        />

        <div className="card card-elevated spread">
          <div>
            <span className="field-label">Best Project Classifier (Locked on VAL)</span>
            <h3>Supervised Baseline · 100% Labels · Seed 0</h3>
            <p className="small">Selected strictly on highest mean VAL macro-F1 before deferred TEST evaluation (excluding ResNet-18 reference).</p>
          </div>
          <div className="row-wrap" style={{ gap: 28 }}>
            <div>
              <div className="stat-value green">0.708</div>
              <div className="stat-label">TEST Acc</div>
            </div>
            <div>
              <div className="stat-value accent">0.708</div>
              <div className="stat-label">TEST Macro-F1</div>
            </div>
            <div>
              <div className="stat-value">354 / 500</div>
              <div className="stat-label">Correct</div>
            </div>
          </div>
        </div>

        <div className="grid-2" style={{ gridTemplateColumns: 'minmax(0, 1.3fr) minmax(0, 0.85fr)' }}>
          <div className="card stack-md">
            <div className="spread">
              <div>
                <h3>Interactive 10 × 10 TEST Matrix</h3>
                <p className="caption">Rows = True class · Columns = Predicted class · Click any cell</p>
              </div>
              <label className="toggle-label">
                <input type="checkbox" checked={normalizeCm} onChange={(e) => setNormalizeCm(e.target.checked)} />
                <span>Row %</span>
              </label>
            </div>

            <div className="confusion-grid" role="grid" aria-label="10 by 10 confusion matrix">
              <div className="cm-head-cell" title="True rows vs Predicted columns">
                T\P
              </div>
              {classes.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`cm-head-cell ${colIdx === c.id ? 'active' : ''}`}
                  onClick={() => setColIdx(c.id)}
                  title={c.name}
                >
                  {c.id}
                </button>
              ))}

              {confusionMatrix.map((row, r) => (
                <div key={r} style={{ display: 'contents' }}>
                  <button
                    type="button"
                    className={`cm-head-cell ${rowIdx === r ? 'active' : ''}`}
                    style={{ color: classes[r].color }}
                    onClick={() => setRowIdx(r)}
                    title={classes[r].name}
                  >
                    {r}
                  </button>
                  {row.map((count, c) => {
                    const max = Math.max(...row);
                    const alpha = 0.06 + (count / (max || 1)) * 0.72;
                    const diag = r === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        role="gridcell"
                        className={`cm-val-cell ${rowIdx === r && colIdx === c ? 'selected' : ''}`}
                        style={{
                          background: diag
                            ? `rgba(52, 211, 153, ${alpha})`
                            : `rgba(56, 189, 248, ${count === 0 ? 0.03 : alpha})`,
                        }}
                        onClick={() => {
                          setRowIdx(r);
                          setColIdx(c);
                        }}
                        aria-label={`${classes[r].name} predicted as ${classes[c].name}: ${count}`}
                      >
                        {normalizeCm ? `${Math.round((count / 50) * 100)}%` : count}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="row-wrap caption">
              {classes.map((c) => (
                <span key={c.id} className="row-wrap" style={{ gap: 5 }}>
                  <span className="class-dot" style={{ backgroundColor: c.color }} />
                  <span>
                    {c.id}: {c.name}
                  </span>
                </span>
              ))}
            </div>
          </div>

          <div className="stack-md">
            <div className="card card-elevated stack-md">
              <h3>Selected Cell Diagnostic</h3>
              <div className="row-wrap">
                <strong style={{ color: classes[rowIdx].color }}>{classes[rowIdx].name}</strong>
                <ArrowRight size={16} />
                <strong style={{ color: classes[colIdx].color }}>{classes[colIdx].name}</strong>
              </div>
              <div className="stat-value accent">{cmSelected} samples</div>
              <div className="grid-2">
                <div className="card" style={{ padding: 12 }}>
                  <span className="field-label">Row Share</span>
                  <strong className="mono">{((cmSelected / cmRowTotal) * 100).toFixed(1)}%</strong>
                </div>
                <div className="card" style={{ padding: 12 }}>
                  <span className="field-label">Col Share</span>
                  <strong className="mono">{((cmSelected / cmColTotal) * 100).toFixed(1)}%</strong>
                </div>
              </div>
              <p className="caption">Total correct diagonal: {cmCorrect} / 500 TEST images.</p>
            </div>

            <div className="card stack-md">
              <h4>Top Directional Confusions</h4>
              <div className="stack-md" style={{ gap: 8 }}>
                {topErrors.map((err) => (
                  <button
                    key={`${err.t}-${err.p}`}
                    type="button"
                    className="btn sm"
                    style={{ justifyContent: 'space-between' }}
                    onClick={() => {
                      setRowIdx(err.t);
                      setColIdx(err.p);
                    }}
                  >
                    <span>
                      {classes[err.t].name} → {classes[err.p].name}
                    </span>
                    <strong className="mono amber">{err.count}</strong>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Method</th>
                <th>Labels</th>
                <th>VAL Acc</th>
                <th>VAL F1</th>
                <th>TEST Acc</th>
                <th>TEST F1</th>
                <th>Trainable Params</th>
                <th>Train Time (s)</th>
                <th>Infer (ms)</th>
                <th>Peak GPU (MB)</th>
              </tr>
            </thead>
            <tbody>
              {classifierMetrics.map((item) => (
                <tr
                  key={`${item.method}-${item.labels}`}
                  className={item.method === 'supervised_baseline' && item.labels === 100 ? 'highlight-row' : ''}
                >
                  <td>
                    <span className="class-dot" style={{ display: 'inline-block', marginRight: 8, backgroundColor: item.color }} />
                    {item.short}
                  </td>
                  <td className="mono">{item.labels}%</td>
                  <td className="mono">
                    {item.valAcc === null ? 'withheld' : `${item.valAcc.toFixed(3)} ± ${item.valAccStd?.toFixed(3)}`}
                  </td>
                  <td className="mono">
                    {item.valF1 === null ? 'withheld' : `${item.valF1.toFixed(3)} ± ${item.valF1Std?.toFixed(3)}`}
                  </td>
                  <td className="mono">
                    {item.testAcc.toFixed(3)} ± {item.testAccStd.toFixed(3)}
                  </td>
                  <td className="mono">
                    {item.testF1.toFixed(3)} ± {item.testF1Std.toFixed(3)}
                  </td>
                  <td className="mono">{item.trainableParams.toLocaleString()}</td>
                  <td className="mono">{item.trainTimeS.toFixed(1)}</td>
                  <td className="mono">{item.inferMs.toFixed(3)}</td>
                  <td className="mono">{item.peakGpuMemMb}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid-2">
          <FigureCard
            src="/assets/final12/confusion-matrix.webp"
            alt="TEST Confusion Matrix — Supervised Baseline (100% Labels, Seed 0)"
            caption="Notebook Cell 51 (D12): Official TEST confusion matrix (0.708 acc/F1; wing → boathouse 17, Sussex → cocker 16)."
          />
          <FigureCard
            src="/assets/final12/val-curves.webp"
            alt="Classifier VAL Macro-F1 Learning Curves (100% & 10% Labels, Seed 0)"
            caption="Notebook Cell 50 (D11): Validation macro-F1 trajectories across 3,000 steps for 100% and 10% label budgets."
          />
        </div>
      </section>
    </div>
  );
}
