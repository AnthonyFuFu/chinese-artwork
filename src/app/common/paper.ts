import { GridSettings, SealKind } from './models/item';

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

/** 一方印章的外框；圖片依比例縮放，置中放在框裡 */
export interface SealPlace extends Rect {
  kind: SealKind;
}

export interface PaperLayout {
  width: number;
  height: number;
  sheets: PaperSheet[];
  cells: PaperCell[];
  /** 落款每一行的小字位置，順序即書寫順序；沒有開啟落款時為空陣列 */
  signature: PaperCell[][];
  /** 落款每一行的範圍，寬度為 0、位於中心 */
  signatureLines: Rect[];
  /** 還沒有開啟落款時，留給落款的空白格 */
  blanks: Rect[];
  /** 無框的字與落款，每一行的中心虛線 */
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

/** 落款一個字的大小；與正文、行與行之間以半個小字錯開 */
const SMALL = 24;

/** 落款兩行中心的距離，只比一個字寬一點 */
const LINE_PITCH = 26;

/** 印章的寬度；紙邊到格線是 12，蓋在格線上才不會超出紙張 */
const SEAL = 22;

/** 引首章與壓角章常是長方形，最高到寬度的 1.5 倍 */
const TALL_SEAL = SEAL * 1.5;

/** 印章四周不畫線的距離；印章寬以 1.2 公分計，約 0.3 公分，落款兩方章之間也剛好不留線 */
export const SEAL_CLEARANCE = SEAL / 4;

/** 落款最後一個字到印章的距離 */
const SEAL_MARGIN = 5;

/** 紙張名稱所佔的高度 */
const CAPTION = 22;

/** 春聯沒有落款 */
export const hasSignature = ({ paper, signature }: GridSettings) => paper === 'grid' && signature;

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
function gridLayout(settings: GridSettings): PaperLayout {
  const { columns, rows, emptyRows, ratio, guide, centerLine } = settings;
  const cellHeight = CELL * ratio;
  const width = columns * CELL + BORDER * 2;
  const height = rows * cellHeight + BORDER * 2;
  const layout: PaperLayout = {
    width,
    height,
    sheets: [{ x: 0, y: 0, width, height, caption: '', flakes: '' }],
    cells: [],
    signature: [],
    signatureLines: [],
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
    } else if (filled < rows && !settings.signature) {
      layout.blanks.push({ x, y: BORDER + cellHeight * filled, width: CELL, height: cellHeight * (rows - filled) });
    }
  }
  if (settings.signature) {
    addSignature(layout, settings, { x: BORDER, y: height - BORDER - cellHeight * emptyRows, width: CELL, height: cellHeight * emptyRows });
  }
  return layout;
}

/** 落款寫在空白行裡，由右至左；第二行的開頭比第一行低半個字，第一行則早一個字結束 */
function addSignature(layout: PaperLayout, settings: GridSettings, area: Rect): void {
  const { signatureLines: lines, signatureCenterLine } = settings;
  for (let line = 0; line < lines; line++) {
    const center = area.x + area.width / 2 + LINE_PITCH * ((lines - 1) / 2 - line);
    const top = (SMALL / 2) * (line + 1);
    const height = Math.max(0, area.height - top - (line < lines - 1 ? SMALL : 0));
    const count = Math.floor(height / SMALL);
    const cells: PaperCell[] = [];
    layout.signatureLines.push({ x: center, y: area.y + top, width: 0, height });
    layout.signature.push(cells);
    for (let i = 0; i < count; i++) {
      const label = lines === 1 ? `落款 第 ${i + 1} 字` : `落款 第 ${line + 1} 行 第 ${i + 1} 字`;
      cells.push({ x: center - SMALL / 2, y: area.y + top + SMALL * i, width: SMALL, height: SMALL, label });
    }
    if (signatureCenterLine && count > 0) {
      layout.centerLines.push({ x: center, y: area.y + top, width: 0, height: SMALL * count });
    }
  }
}

/** 落款每個字的位置，依書寫順序；lengths 為每一行的字數，放不下的字為 null */
export function placeSignature(layout: PaperLayout, lengths: number[]): (PaperCell | null)[] {
  return lengths.flatMap((length, line) => Array.from({ length }, (_, i) => layout.signature[line]?.[i] ?? null));
}

/**
 * 印章的位置。引首章蓋在最右邊格線上、第 1 與第 2 格的交界，壓角章在倒數第 2 與第 3 格的交界；
 * 落款章與姓名章依序接在落款的字後面，相隔半方印章，這一行放不下就換到下一行。
 * available 為有圖片的印章，lengths 為落款每一行的字數；放不下的印章不會出現在結果裡。
 */
export function placeSeals(settings: GridSettings, layout: PaperLayout, available: SealKind[], lengths: number[]): SealPlace[] {
  if (settings.paper !== 'grid' || !settings.seals) return [];
  const places: SealPlace[] = [];
  const cellHeight = CELL * settings.ratio;
  const onEdge = (kind: SealKind, row: number) => {
    if (!available.includes(kind) || row < 1 || row >= settings.rows) return;
    const center = BORDER + cellHeight * row;
    if (places.some(({ y, height }) => y + height / 2 === center)) return; // 只有三行時，兩方章會在同一點
    places.push({ kind, x: layout.width - BORDER - SEAL / 2, y: center - TALL_SEAL / 2, width: SEAL, height: TALL_SEAL });
  };
  onEdge('opening', 1);
  onEdge('corner', settings.rows - 2);

  const lines = layout.signatureLines;
  const signed = placeSignature(layout, lengths);
  if (lines.length === 0 || signed.includes(null)) return places;
  const last = signed.at(-1);
  let line = last ? lines.findIndex(({ x }) => x === last.x + SMALL / 2) : 0;
  let y = last ? last.y + SMALL + SEAL_MARGIN : lines[0].y;
  for (const kind of ['studio', 'name'] as const) {
    if (!available.includes(kind)) continue;
    if (y + SEAL > lines[line].y + lines[line].height) {
      const next = lines[++line];
      if (!next || next.height < SEAL) break;
      y = next.y;
    }
    places.push({ kind, x: lines[line].x - SEAL / 2, y, width: SEAL, height: SEAL });
    y += SEAL * 1.5;
  }
  return places;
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
    signature: [],
    signatureLines: [],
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
