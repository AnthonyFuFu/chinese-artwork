import { GridSettings } from './models/item';

/**
 * 紙張的版面：只算位置，不管怎麼畫。座標單位與螢幕無關，畫面依需要整張縮放。
 * iOS（PaperLayout.swift）與 Android（PaperLayout.kt）使用相同的數字，三邊要一起改。
 */

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** 一個字的位置；陣列順序即書寫順序 */
export interface PaperCell extends Rect {
  label: string;
}

/** 一張紙；春聯才有名稱與灑金 */
export interface PaperSheet extends Rect {
  caption: string;
  /** 灑金的 SVG 路徑 */
  flakes: string;
}

export interface PaperLayout {
  width: number;
  height: number;
  sheets: PaperSheet[];
  cells: PaperCell[];
  /** 落款用的空白格 */
  blanks: Rect[];
  /** 無框時，每一列字的中心虛線 */
  centerLines: Rect[];
}

/** 一格的寬度 */
export const CELL = 60;

/** 宣紙邊緣到格子的距離 */
const BORDER = 12;

/** 春聯紙寬為字距的 1.4 倍，與常見的七言紙（17×104、23×115、32×180 公分）相近 */
const STRIP = CELL * 1.4;

/** 天地：上下各留半個字，橫批則是左右 */
const MARGIN = CELL / 2;

const GAP = 24;

/** 紙張名稱所佔的高度 */
const CAPTION = 22;

export function paperLayout(settings: GridSettings): PaperLayout {
  if (settings.paper === 'grid') return gridLayout(settings);
  switch (settings.couplet) {
    case 'triple':
      return tripleLayout(settings.banner);
    case 'pair':
      return stripsLayout(['上聯', '下聯'], 7, GAP * 2);
    case 'four':
      return stripsLayout(Array.from({ length: settings.strips }, (_, i) => `第 ${i + 1} 幅`), 4, GAP);
  }
}

/** 直書由右至左，最左一列的下方可留白 */
function gridLayout({ columns, rows, emptyRows, ratio, guide, centerLine }: GridSettings): PaperLayout {
  const cellHeight = CELL * ratio;
  const width = columns * CELL + BORDER * 2;
  const height = rows * cellHeight + BORDER * 2;
  const layout: PaperLayout = {
    width,
    height,
    sheets: [{ x: 0, y: 0, width, height, caption: '', flakes: '' }],
    cells: [],
    blanks: [],
    centerLines: [],
  };
  for (let column = 0; column < columns; column++) {
    const x = width - BORDER - CELL * (column + 1);
    const filled = column === columns - 1 ? rows - emptyRows : rows;
    for (let row = 0; row < filled; row++) {
      const label = `第 ${layout.cells.length + 1} 格`;
      layout.cells.push({ x, y: BORDER + cellHeight * row, width: CELL, height: cellHeight, label });
    }
    if (guide === 'none') {
      if (centerLine && filled > 0) {
        layout.centerLines.push({ x: x + CELL / 2, y: BORDER, width: 0, height: cellHeight * filled });
      }
    } else if (filled < rows) {
      layout.blanks.push({ x, y: BORDER + cellHeight * filled, width: CELL, height: cellHeight * (rows - filled) });
    }
  }
  return layout;
}

/** 並排的直幅，第一幅在最右邊 */
function stripsLayout(captions: string[], length: number, gap: number): PaperLayout {
  const width = captions.length * (STRIP + gap) - gap;
  const strips = captions.map((caption, i) => verticalStrip(caption, length, width - STRIP - i * (STRIP + gap), 0));
  return coupletLayout(width, stripLength(length) + CAPTION, strips);
}

/** 門型：上聯在右、下聯在左，橫批在上方由右至左 */
function tripleLayout(banner: number): PaperLayout {
  const width = stripLength(banner);
  const top = CAPTION + STRIP + GAP;
  return coupletLayout(width, top + stripLength(7) + CAPTION, [
    verticalStrip('上聯', 7, width - STRIP, top),
    verticalStrip('下聯', 7, 0, top),
    horizontalStrip('橫批', banner, 0, CAPTION),
  ]);
}

interface Strip {
  sheet: Omit<PaperSheet, 'flakes'>;
  cells: PaperCell[];
}

const stripLength = (length: number) => length * CELL + MARGIN * 2;

function verticalStrip(caption: string, length: number, x: number, y: number): Strip {
  return {
    sheet: { x, y, width: STRIP, height: stripLength(length), caption },
    cells: stripCells(caption, length, (i) => ({ x: x + (STRIP - CELL) / 2, y: y + MARGIN + CELL * i })),
  };
}

function horizontalStrip(caption: string, length: number, x: number, y: number): Strip {
  const width = stripLength(length);
  return {
    sheet: { x, y, width, height: STRIP, caption },
    cells: stripCells(caption, length, (i) => ({
      x: x + width - MARGIN - CELL * (i + 1),
      y: y + (STRIP - CELL) / 2,
    })),
  };
}

function stripCells(caption: string, length: number, position: (i: number) => { x: number; y: number }): PaperCell[] {
  return Array.from({ length }, (_, i) => ({
    ...position(i),
    width: CELL,
    height: CELL,
    label: `${caption} 第 ${i + 1} 字`,
  }));
}

function coupletLayout(width: number, height: number, strips: Strip[]): PaperLayout {
  return {
    width,
    height,
    sheets: strips.map(({ sheet }, i) => ({ ...sheet, flakes: goldFlakes(sheet, i + 1) })),
    cells: strips.flatMap(({ cells }) => cells),
    blanks: [],
    centerLines: [],
  };
}

/** 灑金：大小與形狀不規則的金箔碎片。以固定的種子產生，重畫時位置不變 */
function goldFlakes(sheet: Rect, seed: number): string {
  let state = seed * 7919;
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647;
  const corners = 5;
  let path = '';
  for (let i = Math.round((sheet.width * sheet.height) / 340); i > 0; i--) {
    const x = sheet.x + 3 + random() * (sheet.width - 6);
    const y = sheet.y + 3 + random() * (sheet.height - 6);
    const radius = 0.6 + 2.8 * random() ** 3; // 多數細小，偶爾幾片大的
    for (let corner = 0; corner < corners; corner++) {
      const angle = ((corner + random() * 0.8) / corners) * Math.PI * 2;
      const reach = radius * (0.5 + 0.7 * random());
      const point = `${(x + Math.cos(angle) * reach).toFixed(1)} ${(y + Math.sin(angle) * reach).toFixed(1)}`;
      path += (corner === 0 ? 'M' : 'L') + point;
    }
    path += 'Z';
  }
  return path;
}
