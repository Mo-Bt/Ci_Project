import { describe, expect, it } from 'vitest';
import { getOfficialMilestoneTables, hyperparameterTrials, tableToCsv, tableToLatex } from './milestoneTables';

describe('milestoneTables', () => {
  it('exports all 15 recorded hyperparameter trials within the 8-trial limit', () => {
    expect(hyperparameterTrials).toHaveLength(15);
    const chosen = hyperparameterTrials.filter((t) => t.chosen);
    expect(chosen).toHaveLength(4);
    expect(chosen.find((t) => t.method === 'linear_probe')?.trial).toBe(4);
    expect(chosen.find((t) => t.method === 'mlp_probe')?.trial).toBe(2);
  });

  it('builds all four official tables and serializes valid CSV and LaTeX', () => {
    const tables = getOfficialMilestoneTables();
    expect(tables).toHaveLength(4);
    const csv = tableToCsv(['A', 'B, C'], [['1', 'x "y"']]);
    expect(csv).toBe('A,"B, C"\n1,"x ""y"""');
    const tex = tableToLatex('Cap & 10%', 'tab:test', ['Method', 'F1_test'], [['VAE', '0.666 ± 0.024']]);
    expect(tex).toContain('\\caption{Cap \\& 10\\%}');
    expect(tex).toContain('F1\\_test');
    expect(tex).toContain('$\\pm$');
  });
});
