import { CoupletKind, GridSettings, GuideStyle, PaperKind } from './models/item';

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

/** 各項數量的範圍；空白行另外不可超過行數 */
export const GRID_LIMITS = {
  columns: [1, 12],
  rows: [1, 50],
  emptyRows: [0, 50],
  strips: [1, 8],
} as const;
