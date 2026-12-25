import { DEFAULT_GRID } from '../services/account.service';
import { GridSettings } from './models/item';
import { CELL, PaperLayout, paperLayout } from './paper';

const layout = (change: Partial<GridSettings>) => paperLayout({ ...DEFAULT_GRID, ...change });
const couplet = (change: Partial<GridSettings>) => layout({ paper: 'couplet', ...change });

function expectInside({ width, height, sheets, cells }: PaperLayout): void {
  for (const { x, y, width: w, height: h } of [...sheets, ...cells]) {
    expect(x).toBeGreaterThanOrEqual(-0.001);
    expect(y).toBeGreaterThanOrEqual(-0.001);
    expect(x + w).toBeLessThanOrEqual(width + 0.001);
    expect(y + h).toBeLessThanOrEqual(height + 0.001);
  }
}

describe('paperLayout', () => {
  it('should write a grid from right to left, leaving blank cells at the end', () => {
    const { cells, blanks } = layout({ columns: 2, rows: 3, emptyRows: 1 });
    expect(cells.length).toBe(5);
    expect(cells[0].x).toBeGreaterThan(cells[3].x);
    expect(cells[0].y).toBe(cells[3].y);
    expect(blanks[0].height).toBe(CELL);
  });

  it('should only offer the center line without a frame', () => {
    expect(layout({ guide: 'cross', centerLine: true }).centerLines).toEqual([]);
    expect(layout({ guide: 'none', centerLine: false }).centerLines).toEqual([]);
    const { centerLines, blanks } = layout({ guide: 'none', centerLine: true, columns: 2 });
    expect(centerLines.length).toBe(2);
    expect(blanks).toEqual([]);
  });

  it.each([4, 7] as const)('should put the first line on the right, the second on the left and a %i-character banner on top', (banner) => {
    const result = couplet({ couplet: 'triple', banner });
    const [first, second, top] = result.sheets;
    expect(result.cells.length).toBe(14 + banner);
    expect(result.cells.map(({ label }) => label)).toContain('橫批 第 1 字');
    expect(first.x).toBeGreaterThan(second.x + second.width);
    expect(top.y + top.height).toBeLessThan(first.y);
    expect(result.cells[14].x).toBeGreaterThan(result.cells[15].x); // 橫批由右至左
    expectInside(result);
  });

  it('should leave half a character above and below each strip', () => {
    for (const change of [{ couplet: 'triple' }, { couplet: 'pair' }, { couplet: 'four' }] as const) {
      const { sheets, cells } = couplet(change);
      const strip = sheets[0];
      const written = cells.filter(({ label }) => label.startsWith(strip.caption + ' '));
      expect(written[0].y - strip.y).toBe(CELL / 2);
      expect(strip.y + strip.height - (written.at(-1)!.y + CELL)).toBe(CELL / 2);
    }
  });

  it('should lay out as many four-character strips as asked, from right to left', () => {
    const result = couplet({ couplet: 'four', strips: 3 });
    expect(result.cells.length).toBe(12);
    expect(result.sheets.map(({ caption }) => caption)).toEqual(['第 1 幅', '第 2 幅', '第 3 幅']);
    expect(result.sheets[0].x).toBeGreaterThan(result.sheets[1].x);
    expectInside(result);
  });

  it('should sprinkle the same gold every time', () => {
    const flakes = () => couplet({}).sheets.map((sheet) => sheet.flakes);
    expect(flakes()).toEqual(flakes());
    expect(new Set(flakes()).size).toBe(3);
  });
});
