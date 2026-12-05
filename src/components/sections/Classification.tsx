import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Image as ImageIcon,
  Network,
  ScanSearch,
  Target,
  Upload,
  X,
} from "lucide-react";
import {
  classes,
  classifierMetrics,
  classifierMethods,
  confusionMatrix,
  confusionMeta,
} from "../../data/project";
import { BarChart } from "../charts";
import {
  Callout,
  EvidenceBadge,
  Math as MathTex,
  Section,
  Segmented,
} from "../ui";

export function ClassificationSection() {
  const [method, setMethod] = useState("finetuned_encoder");
  const current = classifierMethods.find((item) => item.method === method)!;
  const metrics = classifierMetrics.filter((item) => item.method === method);
  const stages = [
    "64×64 image",
    "Encoder",
    "μ · 128-D",
    current.method.includes("probe")
      ? "Frozen head"
      : current.method === "pretrained_reference"
        ? "ResNet head"
        : "Classifier head",
    "10 logits",
  ];
  return (
    <Section
      id="classification"
      number="14"
      eyebrow="Encoder classification comparison"
      title="Does unsupervised learning transfer?"
      description="The same ten-class task is approached through frozen probes, end-to-end fine-tuning, and a supervised baseline. Select a method to trace its exact information path."
    >
      <div
        className="method-tabs"
        role="tablist"
        aria-label="Classification methods"
      >
        {classifierMethods.map((item) => (
          <button
            key={item.method}
            role="tab"
            aria-selected={method === item.method}
            className={method === item.method ? "active" : ""}
            onClick={() => setMethod(item.method)}
          >
            <i style={{ background: item.color }} />
            <span>{item.title}</span>
            {method === item.method && <ChevronRight size={15} />}
          </button>
        ))}
      </div>
      <div className="classification-detail-grid">
        <div className="panel method-detail" key={current.method}>
          <div className="spread">
            <span className="mini-tag" style={{ color: current.color }}>
              SELECTED METHOD
            </span>
            <EvidenceBadge>Notebook Cells 57–62</EvidenceBadge>
          </div>
          <h3>{current.title}</h3>
          <p className="muted">{current.note}</p>
          <div className="method-flow">
            {stages.map((stage, index) => (
              <div className="method-flow-item" key={`${stage}-${index}`}>
                <div className={index === 1 || index === 2 ? "highlight" : ""}>
                  {index === 0 ? (
                    <ImageIcon size={18} />
                  ) : index === 4 ? (
                    <Target size={18} />
                  ) : (
                    <Network size={18} />
                  )}
                  <strong>{stage}</strong>
                </div>
                {index < stages.length - 1 && <ArrowRight size={15} />}
              </div>
            ))}
          </div>
          <div className="method-facts">
            <div>
              <span>Initialization</span>
              <strong>{current.init}</strong>
            </div>
            <div>
              <span>Representation</span>
              <strong>{current.representation}</strong>
            </div>
            <div>
              <span>Trainable parameters</span>
              <strong>{current.trainable}</strong>
            </div>
            <div>
              <span>Loss</span>
              <strong>{current.loss}</strong>
            </div>
          </div>
          <Callout>
            {current.method === "pretrained_reference"
              ? "The pretrained reference was trained on ImageNet, so its VAL score is withheld. It is an upper reference, not evidence about VAE pretraining."
              : current.method.includes("probe")
                ? "Only the head is trainable. TRAIN-subset mean and standard deviation are fitted before standardizing μ; the affine transform preserves linear-probe semantics."
                : "The classifier uses cross-entropy and restores the checkpoint with the highest VAL macro-F1. TEST is evaluated only after selection."}
          </Callout>
        </div>
        <div className="panel method-metrics">
          <div className="panel-heading">
            <div>
              <h3>Measured performance</h3>
              <p className="muted tiny">
                Mean ± standard deviation over seeds 0, 1, 2.
              </p>
            </div>
          </div>
          <BarChart
            data={metrics.map((item) => ({
              label: `${item.labels}% labels · TEST`,
              value: item.testAcc,
              error: item.testAccStd,
              color: current.color,
              sublabel: `F1 ${item.testF1.toFixed(3)}`,
            }))}
            yLabel="TEST accuracy"
            yMax={1}
            height={330}
            yFormat={(value) => value.toFixed(2)}
          />
          <div className="mini-metric-table">
            <table>
              <thead>
                <tr>
                  <th>Labels</th>
                  <th>VAL acc</th>
                  <th>VAL F1</th>
                  <th>TEST acc</th>
                  <th>TEST F1</th>
                </tr>
              </thead>
              <tbody>
                {metrics.map((item) => (
                  <tr key={item.labels}>
                    <td>{item.labels}%</td>
                    <td>
                      {item.valAcc === null
                        ? "withheld"
                        : `${item.valAcc.toFixed(3)} ± ${item.valAccStd?.toFixed(3)}`}
                    </td>
                    <td>
                      {item.valF1 === null
                        ? "withheld"
                        : `${item.valF1.toFixed(3)} ± ${item.valF1Std?.toFixed(3)}`}
                    </td>
                    <td>
                      {item.testAcc.toFixed(3)} ± {item.testAccStd.toFixed(3)}
                    </td>
                    <td>
                      {item.testF1.toFixed(3)} ± {item.testF1Std.toFixed(3)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div className="grid-2 bottom-gap">
        <div className="panel card-pad">
          <h3>Frozen probes: linear versus MLP</h3>
          <p className="muted small">
            A nonlinear head improves TEST macro-F1 from <strong>0.374</strong>{" "}
            to <strong>0.460</strong> at 100% labels. This suggests that some
            class information is present but not linearly accessible.
          </p>
          <div className="formula-chip">
            <MathTex formula="p(y|c)=\\mathrm{softmax}(W_\\mu\\operatorname{Standardize}(\\mu)+b)" />
          </div>
        </div>
        <div className="panel card-pad">
          <h3>Fine-tuning versus supervised</h3>
          <p className="muted small">
            At 100% labels, supervised TEST macro-F1 is <strong>0.721</strong>{" "}
            versus <strong>0.666</strong> for VAE fine-tuning. VAE pretraining
            helps optimization/transfer relative to a frozen probe, but does not
            beat supervised training here.
          </p>
          <div className="formula-chip">
            <MathTex formula="L_{cls}=-\\sum_{i=1}^{n}\\log p_\\theta(y_i|x_i)" />
          </div>
        </div>
      </div>
    </Section>
  );
}

export function ClassificationDemoSection() {
  const [trueClass, setTrueClass] = useState(2);
  const [predictedClass, setPredictedClass] = useState(1);
  const [mode, setMode] = useState<"recorded" | "limits">("recorded");
  const [fileName, setFileName] = useState("");
  const row = confusionMatrix[trueClass];
  const column = confusionMatrix.map((item) => item[predictedClass]);
  const tp = confusionMatrix[predictedClass][predictedClass];
  const fp = column.reduce(
    (sum, value, index) => sum + (index === predictedClass ? 0 : value),
    0,
  );
  const fn = row.reduce(
    (sum, value, index) => sum + (index === trueClass ? 0 : value),
    0,
  );
  const precision = tp / (tp + fp || 1);
  const recall = tp / (tp + fn || 1);
  const f1 = (2 * precision * recall) / (precision + recall || 1);
  const selectedCount = row[predictedClass];
  return (
    <Section
      id="classification-demo"
      number="15"
      eyebrow="Classification demo"
      title="Inspect the decision—not a pretend model."
      description="Replay the actual aggregate confusion counts from the best project classifier. Every count, precision, recall, and F1 value is derived from the recorded matrix."
    >
      <div className="spread" style={{ marginBottom: 20 }}>
        <Segmented
          label="Classification demo mode"
          value={mode}
          onChange={setMode}
          options={[
            { value: "recorded", label: "Recorded prediction explorer" },
            { value: "limits", label: "Live inference limits" },
          ]}
        />
        <EvidenceBadge>
          {confusionMeta.method} · {confusionMeta.labels}% labels · seed{" "}
          {confusionMeta.seed}
        </EvidenceBadge>
      </div>
      {mode === "recorded" ? (
        <div className="demo-grid">
          <div className="panel demo-controls">
            <div className="panel-heading">
              <div>
                <h3>Choose a recorded decision</h3>
                <p className="muted tiny">
                  True class selects a matrix row; predicted class selects a
                  column.
                </p>
              </div>
              <ScanSearch size={17} />
            </div>
            <label className="field-label" htmlFor="true-class">
              True class
            </label>
            <select
              id="true-class"
              className="select"
              value={trueClass}
              onChange={(event) => setTrueClass(Number(event.target.value))}
            >
              {classes.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.id} · {item.name}
                </option>
              ))}
            </select>
            <label className="field-label" htmlFor="predicted-class">
              Predicted class
            </label>
            <select
              id="predicted-class"
              className="select"
              value={predictedClass}
              onChange={(event) =>
                setPredictedClass(Number(event.target.value))
              }
            >
              {classes.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.id} · {item.name}
                </option>
              ))}
            </select>
            <div className="decision-path">
              <div>
                <span>TRUE</span>
                <strong style={{ color: classes[trueClass].color }}>
                  {classes[trueClass].name}
                </strong>
              </div>
              <ArrowRight size={20} />
              <div>
                <span>PREDICTED</span>
                <strong style={{ color: classes[predictedClass].color }}>
                  {classes[predictedClass].name}
                </strong>
              </div>
            </div>
            <div className="decision-count">
              <span>Recorded samples with this exact decision</span>
              <strong>
                {selectedCount}
                <small> / {row.reduce((sum, value) => sum + value, 0)}</small>
              </strong>
            </div>
            <Callout
              variant={selectedCount > 0 ? "success" : "info"}
              title={
                selectedCount > 0
                  ? trueClass === predictedClass
                    ? "Correct prediction"
                    : "Recorded confusion"
                  : "No recorded samples"
              }
            >
              {selectedCount > 0
                ? `${selectedCount} ${classes[trueClass].name} images were predicted as ${classes[predictedClass].name} in this seed's official TEST set.`
                : `The recorded seed made zero ${classes[trueClass].name} → ${classes[predictedClass].name} predictions.`}
            </Callout>
          </div>
          <div className="panel demo-metrics">
            <div className="panel-heading">
              <div>
                <h3>Derived class metrics</h3>
                <p className="muted tiny">
                  Calculated from the selected predicted class and its
                  row/column.
                </p>
              </div>
              <EvidenceBadge kind="simulation">Exact arithmetic</EvidenceBadge>
            </div>
            <div className="grid-3 compact">
              <div className="metric-tile">
                <span>Precision</span>
                <strong>{precision.toFixed(3)}</strong>
                <MathTex formula={`${tp}/(${tp}+${fp})`} />
              </div>
              <div className="metric-tile">
                <span>Recall</span>
                <strong>{recall.toFixed(3)}</strong>
                <MathTex formula={`${tp}/(${tp}+${fn})`} />
              </div>
              <div className="metric-tile">
                <span>F1</span>
                <strong>{f1.toFixed(3)}</strong>
                <MathTex formula="2PR/(P+R)" />
              </div>
            </div>
            <div className="prediction-bars">
              <span className="field-label">
                All recorded predictions for true class:{" "}
                {classes[trueClass].name}
              </span>
              {row.map((count, index) => (
                <button
                  key={index}
                  className={predictedClass === index ? "active" : ""}
                  onClick={() => setPredictedClass(index)}
                >
                  <span>{classes[index].name}</span>
                  <i>
                    <b
                      style={{
                        width: `${(count / 50) * 100}%`,
                        background: classes[index].color,
                      }}
                    />
                  </i>
                  <strong className="mono">{count}</strong>
                </button>
              ))}
            </div>
            <div
              className="matrix-mini"
              aria-label="Ten by ten confusion counts"
            >
              <div className="matrix-mini-row header">
                <span />
                {classes.map((item) => (
                  <span key={item.id} title={item.name}>
                    {item.id}
                  </span>
                ))}
              </div>
              {confusionMatrix.map((matrixRow, rowIndex) => (
                <button
                  key={rowIndex}
                  className={`matrix-mini-row ${rowIndex === trueClass ? "active-row" : ""}`}
                  onClick={() => setTrueClass(rowIndex)}
                >
                  <span style={{ color: classes[rowIndex].color }}>
                    {rowIndex}
                  </span>
                  {matrixRow.map((count, colIndex) => (
                    <i
                      key={colIndex}
                      className={`${rowIndex === trueClass && colIndex === predictedClass ? "selected" : ""} ${rowIndex === colIndex ? "diagonal" : ""}`}
                      style={{
                        opacity:
                          count === 0 ? 0.08 : 0.18 + (count / 50) * 0.82,
                      }}
                    >
                      {count}
                    </i>
                  ))}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="inference-limit-grid">
          <div className="panel card-pad">
            <div className="eyebrow">
              <span className="section-number">HONEST INFERENCE</span>What the
              browser can do
            </div>
            <h3>Local image processing is real.</h3>
            <p className="muted">
              The pixel and preprocessing labs decode, resize, inspect, and
              convert local images entirely in your browser. Those calculations
              do not require a checkpoint.
            </p>
            <div className="limit-list">
              <div>
                <CheckCircle2 size={17} className="green" />
                <span>Local upload and drag/drop</span>
              </div>
              <div>
                <CheckCircle2 size={17} className="green" />
                <span>RGB, pixel, channel, and tensor inspection</span>
              </div>
              <div>
                <CheckCircle2 size={17} className="green" />
                <span>Recorded prediction counts and derived metrics</span>
              </div>
            </div>
          </div>
          <div className="panel card-pad">
            <div className="eyebrow">
              <span className="section-number">UNAVAILABLE</span>What is not
              claimed
            </div>
            <h3>No trained checkpoint inference.</h3>
            <p className="muted">
              No usable, hash-verified VAE/classifier checkpoint is included.
              The website does not turn an uploaded image into a fabricated
              class probability.
            </p>
            <div className="limit-list">
              <div>
                <X size={17} className="orange" />
                <span>No live encoder or decoder forward pass</span>
              </div>
              <div>
                <X size={17} className="orange" />
                <span>No pretrained model download at runtime</span>
              </div>
              <div>
                <X size={17} className="orange" />
                <span>No synthetic “model output” for your image</span>
              </div>
            </div>
            <label className="upload-target compact-upload">
              <Upload size={17} />
              <span>
                <strong>
                  {fileName || "Choose a local image to verify privacy"}
                </strong>
                <span className="tiny muted">
                  The file stays in this tab; no prediction is made.
                </span>
              </span>
              <input
                className="sr-only"
                type="file"
                accept="image/*"
                onChange={(event) =>
                  setFileName(event.target.files?.[0]?.name ?? "")
                }
              />
            </label>
          </div>
        </div>
      )}
      <Callout variant="warning" title="Aggregate, not per-image predictions">
        The confusion matrix contains counts, not individual test-image
        predictions or filenames. This demo never invents a filename, thumbnail,
        confidence score, or prediction record.
      </Callout>
    </Section>
  );
}

export function LabelEfficiencySection() {
  const [labels, setLabels] = useState<10 | 100>(10);
  const [method, setMethod] = useState("finetuned_encoder");
  const current = classifierMetrics.filter((item) => item.method === method);
  const low = current.find((item) => item.labels === labels)!;
  const high = current.find(
    (item) => item.labels === (labels === 10 ? 100 : 10),
  )!;
  const labelCounts: Record<number, number> = { 10: 1154, 100: 11536 };
  const delta = high.testAcc - low.testAcc;
  return (
    <Section
      id="label-efficiency"
      number="16"
      eyebrow="Label-efficiency lab"
      title="Measure the value of each label."
      description="The notebook measured 10% and 100% label budgets with identical methods, steps, and shared stratified subsets. Intermediate budgets are not fabricated."
    >
      <div className="label-budget-control card">
        <div>
          <span className="eyebrow" style={{ marginBottom: 8 }}>
            LABEL BUDGET
          </span>
          <div className="budget-value">
            {labels}%
            <span>{labelCounts[labels].toLocaleString()} TRAIN labels</span>
          </div>
        </div>
        <Segmented
          label="Label budget"
          value={labels}
          onChange={(value) => setLabels(value as 10 | 100)}
          options={[
            { value: 10, label: "10% · 1,154" },
            { value: 100, label: "100% · 11,536" },
          ]}
        />
        <label className="field-label" htmlFor="label-method">
          Method
        </label>
        <select
          id="label-method"
          className="select"
          value={method}
          onChange={(event) => setMethod(event.target.value)}
        >
          {classifierMethods
            .filter((item) => item.method !== "pretrained_reference")
            .map((item) => (
              <option key={item.method} value={item.method}>
                {item.title}
              </option>
            ))}
        </select>
      </div>
      <div className="grid-2">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Measured TEST accuracy</h3>
              <p className="muted tiny">Three seeds · mean ± SD</p>
            </div>
            <EvidenceBadge>Actual results</EvidenceBadge>
          </div>
          <BarChart
            data={current.map((item) => ({
              label: `${item.labels}% labels`,
              value: item.testAcc,
              error: item.testAccStd,
              color: item.labels === labels ? "#22d3ee" : "#4aa8ff",
              sublabel: `${labelCounts[item.labels].toLocaleString()} labels`,
            }))}
            yLabel="TEST accuracy"
            yMax={0.9}
            height={340}
            yFormat={(value) => value.toFixed(2)}
          />
        </div>
        <div className="panel card-pad">
          <div className="panel-heading">
            <div>
              <h3>Budget comparison</h3>
              <p className="muted tiny">
                Exact arithmetic from recorded means.
              </p>
            </div>
          </div>
          <div className="budget-comparison">
            <div>
              <span>
                {labels}% labels · {labelCounts[labels].toLocaleString()}
              </span>
              <strong>{low.testAcc.toFixed(3)}</strong>
              <small>± {low.testAccStd.toFixed(3)}</small>
            </div>
            <ArrowRight size={22} />
            <div>
              <span>
                {high.labels}% labels ·{" "}
                {labelCounts[high.labels].toLocaleString()}
              </span>
              <strong>{high.testAcc.toFixed(3)}</strong>
              <small>± {high.testAccStd.toFixed(3)}</small>
            </div>
          </div>
          <div className="derived-values">
            <div>
              <span>Difference vs selected</span>
              <strong>
                {delta >= 0 ? "+" : ""}
                {(delta * 100).toFixed(2)} pp
              </strong>
            </div>
            <div>
              <span>
                {high.labels > labels ? "Added labels" : "Removed labels"}
              </span>
              <strong>
                {Math.abs(
                  labelCounts[high.labels] - labelCounts[labels],
                ).toLocaleString()}
              </strong>
            </div>
            <div>
              <span>Relative accuracy change</span>
              <strong>
                {delta >= 0 ? "+" : ""}
                {((delta / low.testAcc) * 100).toFixed(1)}%
              </strong>
            </div>
            <div>
              <span>TEST macro-F1 at {labels}%</span>
              <strong>{low.testF1.toFixed(3)}</strong>
            </div>
          </div>
          <Callout variant="warning" title="25% and 50% unavailable">
            Selecting an intermediate budget would require interpolation or
            invention. The notebook did not run those budgets, so this lab only
            compares measured 10% and 100% settings.
          </Callout>
        </div>
      </div>
      <div className="grid-3 bottom-gap">
        {classifierMetrics
          .filter((item) => item.labels === 10)
          .map((item) => (
            <div className="panel card-pad" key={item.method}>
              <span className="mini-tag" style={{ color: item.color }}>
                {item.short}
              </span>
              <div className="stat-value" style={{ marginTop: 12 }}>
                {item.testAcc.toFixed(3)}
              </div>
              <div className="stat-label">TEST accuracy with 10% labels</div>
              <p className="tiny muted" style={{ marginTop: 10 }}>
                At 100%:{" "}
                {classifierMetrics
                  .find(
                    (other) =>
                      other.method === item.method && other.labels === 100,
                  )!
                  .testAcc.toFixed(3)}{" "}
                · Δ{" "}
                {(
                  (classifierMetrics.find(
                    (other) =>
                      other.method === item.method && other.labels === 100,
                  )!.testAcc -
                    item.testAcc) *
                  100
                ).toFixed(1)}{" "}
                pp
              </p>
            </div>
          ))}
      </div>
      <Callout variant="success" title="Recorded conclusion">
        At 10% labels, fine-tuned TEST accuracy is 0.428 ± 0.025 versus
        supervised 0.442 ± 0.032. The notebook treats this difference as a tie
        under its stated spread criterion; the means alone should not be
        overinterpreted.
      </Callout>
    </Section>
  );
}

export function EvaluationSection() {
  const [rowIndex, setRowIndex] = useState(2);
  const [colIndex, setColIndex] = useState(1);
  const [normalize, setNormalize] = useState(false);
  const rowTotal = confusionMatrix[rowIndex].reduce(
    (sum, value) => sum + value,
    0,
  );
  const colTotal = confusionMatrix.reduce((sum, row) => sum + row[colIndex], 0);
  const selected = confusionMatrix[rowIndex][colIndex];
  const sortedErrors = useMemo(
    () =>
      confusionMatrix
        .flatMap((row, trueIndex) =>
          row.map((count, predIndex) => ({ trueIndex, predIndex, count })),
        )
        .filter((item) => item.trueIndex !== item.predIndex)
        .sort((a, b) => b.count - a.count)
        .slice(0, 6),
    [],
  );
  const correct = confusionMatrix.reduce(
    (sum, row, index) => sum + row[index],
    0,
  );
  return (
    <Section
      id="evaluation"
      number="17"
      eyebrow="Evaluation & results"
      title="The evidence, including its limits."
      description="The best project-trained classifier is selected by VAL macro-F1, then evaluated once on TEST. Explore its recorded confusion matrix and compare every measured method."
    >
      <div className="evaluation-hero card">
        <div>
          <span className="eyebrow" style={{ marginBottom: 10 }}>
            BEST PROJECT CLASSIFIER
          </span>
          <h3>Supervised baseline · 100% labels · seed 1</h3>
          <p className="muted small">
            Selected by highest mean VAL macro-F1 among project-trained models.
            Pretrained ResNet-18 is excluded because it is an external upper
            reference.
          </p>
        </div>
        <div className="evaluation-score">
          <div>
            <strong>0.732</strong>
            <span>TEST accuracy</span>
          </div>
          <div>
            <strong>0.732</strong>
            <span>TEST macro-F1</span>
          </div>
          <div>
            <strong>366 / 500</strong>
            <span>correct predictions</span>
          </div>
        </div>
      </div>
      <div className="evaluation-layout">
        <div className="panel confusion-panel">
          <div className="panel-heading">
            <div>
              <h3>Recorded TEST confusion matrix</h3>
              <p className="muted tiny">
                Rows = true class · columns = predicted class · click any cell.
              </p>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={normalize}
                onChange={(event) => setNormalize(event.target.checked)}
              />
              <span />
              Row %
            </label>
          </div>
          <div
            className="confusion-matrix"
            role="grid"
            aria-label="Interactive confusion matrix"
          >
            <div className="cm-cell cm-corner">TRUE ↓ / PRED →</div>
            {classes.map((item) => (
              <button
                key={item.id}
                className={`cm-header ${colIndex === item.id ? "active" : ""}`}
                onClick={() => setColIndex(item.id)}
              >
                {item.id}
              </button>
            ))}
            {confusionMatrix.map((row, trueIndex) => (
              <div className="cm-row" role="row" key={trueIndex}>
                <button
                  className={`cm-header ${rowIndex === trueIndex ? "active" : ""}`}
                  onClick={() => setRowIndex(trueIndex)}
                  style={{ color: classes[trueIndex].color }}
                >
                  {trueIndex}
                </button>
                {row.map((count, predIndex) => {
                  const max = Math.max(...row);
                  const intensity = count / max;
                  return (
                    <button
                      role="gridcell"
                      key={predIndex}
                      aria-label={`${classes[trueIndex].name} predicted ${classes[predIndex].name}: ${count}`}
                      className={`cm-cell ${rowIndex === trueIndex && colIndex === predIndex ? "selected" : ""} ${trueIndex === predIndex ? "diagonal" : ""}`}
                      style={{
                        background: `rgba(${trueIndex === predIndex ? "52,211,153" : "74,168,255"},${0.04 + intensity * (normalize ? 0.72 : 0.8)})`,
                      }}
                      onClick={() => {
                        setRowIndex(trueIndex);
                        setColIndex(predIndex);
                      }}
                    >
                      <strong>
                        {normalize
                          ? `${((count / rowTotal) * 100).toFixed(0)}%`
                          : count}
                      </strong>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="cm-legend">
            {classes.map((item) => (
              <span key={item.id}>
                <i style={{ background: item.color }} />
                {item.id} {item.name}
              </span>
            ))}
          </div>
        </div>
        <div className="evaluation-sidebar">
          <div className="panel card-pad">
            <div className="panel-heading">
              <div>
                <h3>Selected cell</h3>
                <p className="muted tiny">Live arithmetic from the matrix.</p>
              </div>
            </div>
            <div className="cm-selection">
              <span>{classes[rowIndex].name}</span>
              <ArrowRight size={17} />
              <span>{classes[colIndex].name}</span>
            </div>
            <div className="decision-count">
              <span>Count</span>
              <strong>{selected}</strong>
            </div>
            <div className="derived-values">
              <div>
                <span>Row share</span>
                <strong>{((selected / rowTotal) * 100).toFixed(1)}%</strong>
              </div>
              <div>
                <span>Column share</span>
                <strong>{((selected / colTotal) * 100).toFixed(1)}%</strong>
              </div>
              <div>
                <span>Correct diagonal total</span>
                <strong>{correct} / 500</strong>
              </div>
            </div>
            <Callout>
              {rowIndex === colIndex
                ? "This is a correct classification on the diagonal."
                : "This is a directional confusion. For example, Sussex → cocker means a true Sussex image was predicted as cocker spaniel."}
            </Callout>
          </div>
          <div className="panel card-pad">
            <h3>Largest directional confusions</h3>
            <div className="error-list">
              {sortedErrors.map((item) => (
                <button
                  key={`${item.trueIndex}-${item.predIndex}`}
                  onClick={() => {
                    setRowIndex(item.trueIndex);
                    setColIndex(item.predIndex);
                  }}
                >
                  <span>
                    {classes[item.trueIndex].name}
                    <ArrowRight size={12} />
                    {classes[item.predIndex].name}
                  </span>
                  <strong>{item.count}</strong>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="panel results-table-panel" style={{ marginTop: 20 }}>
        <div className="panel-heading">
          <div>
            <h3>All measured classifiers</h3>
            <p className="muted tiny">
              Mean ± SD across three seeds unless noted.
            </p>
          </div>
          <EvidenceBadge>Recorded results</EvidenceBadge>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Method</th>
                <th>Labels</th>
                <th>VAL accuracy</th>
                <th>VAL macro-F1</th>
                <th>TEST accuracy</th>
                <th>TEST macro-F1</th>
                <th>Trainable params</th>
                <th>Train time</th>
              </tr>
            </thead>
            <tbody>
              {classifierMetrics.map((item) => (
                <tr
                  key={`${item.method}-${item.labels}`}
                  className={
                    item.method === "supervised_baseline" && item.labels === 100
                      ? "selected"
                      : ""
                  }
                >
                  <td>
                    <span
                      className="method-dot"
                      style={{ background: item.color }}
                    />
                    {item.short}
                    {item.method === "pretrained_reference" && (
                      <span className="badge info" style={{ marginLeft: 8 }}>
                        reference
                      </span>
                    )}
                  </td>
                  <td>{item.labels}%</td>
                  <td>
                    {item.valAcc === null
                      ? "withheld"
                      : `${item.valAcc.toFixed(3)} ± ${item.valAccStd?.toFixed(3)}`}
                  </td>
                  <td>
                    {item.valF1 === null
                      ? "withheld"
                      : `${item.valF1.toFixed(3)} ± ${item.valF1Std?.toFixed(3)}`}
                  </td>
                  <td>
                    {item.testAcc.toFixed(3)} ± {item.testAccStd.toFixed(3)}
                  </td>
                  <td>
                    {item.testF1.toFixed(3)} ± {item.testF1Std.toFixed(3)}
                  </td>
                  <td>{item.trainableParams.toLocaleString()}</td>
                  <td>{item.trainTimeS.toFixed(1)} s</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="grid-2 bottom-gap">
        <figure className="figure dark-figure">
          <img
            src="/assets/figures/confusion-matrix.webp"
            alt="Recorded best-classifier confusion matrix"
            loading="lazy"
          />
          <figcaption>
            Notebook Cell 64 · original recorded figure. The interactive matrix
            above exposes the same counts.
          </figcaption>
        </figure>
        <figure className="figure dark-figure">
          <img
            src="/assets/figures/validation-curves.webp"
            alt="Recorded classifier validation curves"
            loading="lazy"
          />
          <figcaption>
            Notebook Cell 63 · recorded VAL accuracy and macro-F1 curves. These
            figures are not recomputed in the browser.
          </figcaption>
        </figure>
      </div>
      <Callout variant="success" title="Answer to the research question">
        Yes, the VAE learns representations with measurable class signal: a
        frozen linear probe reaches 0.374 TEST macro-F1. But the representations
        are not equivalent to supervised learning. Fine-tuning reaches 0.666,
        below the supervised baseline's 0.721 at 100% labels. At 10%, the
        notebook treats fine-tuning and supervised performance as a tie under
        seed variability.
      </Callout>
    </Section>
  );
}
