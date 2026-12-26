import { CoupletKind, GridSettings, GuideStyle, PaperKind, SealKind, WritingPart } from './models/item';

/** 導覽時帶入 info，表示保留目前捲動位置（例如切換篩選條件） */
export const KEEP_SCROLL = 'keep-scroll';

/** 集字格的格內輔助線 */
export const GUIDE_OPTIONS: { value: GuideStyle; label: string }[] = [
  { value: 'cross', label: '十字格' },
  { value: 'nine', label: '九宮格' },
  { value: 'none', label: '無框' },
];

/** 集字格的格子比例（寬:高），value 為高度相對於寬度的倍數 */
export const RATIO_OPTIONS: { value: number; label: string }[] = [
  { value: 1, label: '1:1' },
  { value: 1.5, label: '1:1.5' },
  { value: 2, label: '1:2' },
];

export const PAPER_OPTIONS: { value: PaperKind; label: string }[] = [
  { value: 'grid', label: '集字格' },
  { value: 'couplet', label: '春聯' },
];

export const COUPLET_OPTIONS: { value: CoupletKind; label: string }[] = [
  { value: 'triple', label: '三聯' },
  { value: 'pair', label: '二聯' },
  { value: 'four', label: '四字' },
];

export const BANNER_OPTIONS: { value: GridSettings['banner']; label: string }[] = [
  { value: 4, label: '4 字' },
  { value: 7, label: '7 字' },
];

export const SIGNATURE_LINE_OPTIONS: { value: GridSettings['signatureLines']; label: string }[] = [
  { value: 1, label: '一行' },
  { value: 2, label: '二行' },
];

/** 四種印章；順序即個人資料頁的順序 */
export const SEALS: { kind: SealKind; label: string; hint: string }[] = [
  { kind: 'opening', label: '引首章', hint: '第 1、2 格之間的右側' },
  { kind: 'corner', label: '壓角章', hint: '倒數第 2、3 格之間的右側' },
  { kind: 'studio', label: '落款章', hint: '齋號或字號，在落款的最後' },
  { kind: 'name', label: '姓名章', hint: '在落款章的下方' },
];

export const PART_OPTIONS: { value: WritingPart; label: string }[] = [
  { value: 'body', label: '正文' },
  { value: 'signature', label: '落款' },
];

/** 各項數量的範圍；空白行另外不可超過行數 */
export const GRID_LIMITS = {
  columns: [1, 12],
  rows: [1, 50],
  emptyRows: [0, 50],
  strips: [1, 8],
} as const;
