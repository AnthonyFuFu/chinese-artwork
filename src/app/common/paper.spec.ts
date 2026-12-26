import { DEFAULT_GRID } from '../services/account.service';
import { GridSettings, SealKind } from './models/item';
import { CELL, PaperLayout, paperLayout, placeSeals, placeSignature } from './paper';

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

  it('should write the signature in the blank cells, the second line on the left and half a character lower', () => {
    const { signature, blanks, centerLines, cells } = layout({ signature: true, signatureLines: 2 });
    const [[first], [next]] = signature;
    expect(first.label).toBe('落款 第 1 行 第 1 字');
    expect(next.label).toBe('落款 第 2 行 第 1 字');
    expect(next.x).toBeLessThan(first.x);
    expect(next.y - first.y).toBe(first.height / 2);
    expect(first.y).toBeGreaterThan(cells.at(-1)!.y + CELL);
    expect(first.width).toBeLessThan(CELL / 2);
    expect(blanks).toEqual([]); // 落款一定無格
    expect(centerLines.length).toBe(2);
    expect(signature.map((line) => line.length)).toEqual([8, 9]); // 第一行早一個字結束，虛線也是
    expect(centerLines[0].height).toBe(first.height * 8);
  });

  it('should start the second line wherever the writer chose', () => {
    const result = layout({ signature: true, signatureLines: 2 });
    const labels = (lengths: number[]) => placeSignature(result, lengths).map((cell) => cell?.label ?? null);
    expect(labels([2, 1])).toEqual(['落款 第 1 行 第 1 字', '落款 第 1 行 第 2 字', '落款 第 2 行 第 1 字']);
    expect(labels([0, 1])).toEqual(['落款 第 2 行 第 1 字']);
    expect(labels([9, 1])[8]).toBeNull();
    expect(labels([9, 1])[9]).toBe('落款 第 2 行 第 1 字');
  });

  it.each([1, 2] as const)('should keep a signature of %i lines inside the blank cells', (signatureLines) => {
    for (const ratio of [1, 1.5, 2]) for (const emptyRows of [0, 1, 4, 8]) {
      const result = layout({ signature: true, signatureLines, signatureCenterLine: false, ratio, emptyRows });
      expectInside({ ...result, cells: result.signature.flat() });
      expect(result.signature.flat().length > 0).toBe(emptyRows > 0);
      expect(result.centerLines).toEqual([]);
      for (const { y } of result.signature.flat()) expect(y).toBeGreaterThanOrEqual(12 + CELL * ratio * (8 - emptyRows));
    }
  });

  describe('seals', () => {
    const ALL = ['opening', 'corner', 'studio', 'name'] as const;
    const place = (change: Partial<GridSettings>, signed: number | number[], available: SealKind[] = [...ALL]) => {
      const settings = { ...DEFAULT_GRID, ...change };
      const layout = paperLayout(settings);
      const seals = placeSeals(settings, layout, available, [signed].flat());
      expectInside({ ...layout, cells: seals.map((seal) => ({ ...seal, label: seal.kind })) });
      return { layout, seals, of: (kind: SealKind) => seals.find((seal) => seal.kind === kind)! };
    };
    const center = ({ x, y, width, height }: { x: number; y: number; width: number; height: number }) => [x + width / 2, y + height / 2];

    it('should centre the opening and corner seals on the right edge between two cells', () => {
      const { layout, of } = place({ ratio: 1.5 }, 0);
      const [first, , , , , sixth] = layout.cells; // 8 行：倒數第 2 與第 3 格的交界是第 6 格的下緣
      expect(center(of('opening'))).toEqual([first.x + CELL, first.y + first.height]);
      expect(center(of('corner'))).toEqual([sixth.x + CELL, sixth.y + sixth.height]);
    });

    it('should not stack two seals on a short grid', () => {
      expect(place({ rows: 3, emptyRows: 0 }, 0).seals.map(({ kind }) => kind)).toEqual(['opening']);
      expect(place({ rows: 1, emptyRows: 0 }, 0).seals).toEqual([]);
    });

    it('should put the studio and name seals after the signature, half a seal apart', () => {
      const { layout, of } = place({ signature: true }, 3);
      const last = layout.signature[0][2];
      expect(of('studio').y).toBeGreaterThan(last.y + last.height);
      expect(of('name').y - of('studio').y).toBe(of('studio').height * 1.5);
      expect(center(of('name'))[0]).toBe(last.x + last.width / 2);
      expect(place({ signature: true }, 3, ['name']).of('name').y).toBe(of('studio').y); // 只有一方就接在字後面
    });

    it('should continue on the next line, and leave out what does not fit', () => {
      const { layout, of } = place({ signature: true, signatureLines: 2 }, [8, 0]);
      expect(center(of('studio'))[0]).toBe(layout.signatureLines[1].x);
      const written = place({ signature: true, signatureLines: 2 }, [2, 3]); // 第二行有字，就接在第二行後面
      expect(written.of('studio').y).toBeGreaterThan(written.layout.signature[1][2].y);
      expect(center(written.of('studio'))[0]).toBe(written.layout.signatureLines[1].x);
      expect(place({ signature: true }, 9).seals.map(({ kind }) => kind)).toEqual(['opening', 'corner']);
    });

    it('should keep seals on the paper without blank cells', () => {
      expect(place({ signature: true, signatureLines: 2, emptyRows: 0 }, 0).seals.map(({ kind }) => kind)).toEqual(['opening', 'corner']);
    });

    it('should only stamp a grid with seals turned on', () => {
      expect(place({ seals: false, signature: true }, 1).seals).toEqual([]);
      expect(place({ paper: 'couplet' }, 0).seals).toEqual([]);
      expect(place({}, 0).seals.length).toBe(2); // 沒有落款，就沒有落款章與姓名章
    });
  });

  it('should only sign a grid', () => {
    expect(layout({}).signature).toEqual([]);
    expect(couplet({ signature: true }).signature).toEqual([]);
  });
});
