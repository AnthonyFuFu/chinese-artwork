import { GuideStyle } from './models/item';

/** 導覽時帶入 info，表示保留目前捲動位置（例如切換篩選條件） */
export const KEEP_SCROLL = 'keep-scroll';

/** 集字格的格內輔助線 */
export const GUIDE_OPTIONS: { value: GuideStyle; label: string }[] = [
  { value: 'cross', label: '十字格' },
  { value: 'nine', label: '九宮格' },
];

/** 集字格的格子比例（寬:高），value 為高度相對於寬度的倍數 */
export const RATIO_OPTIONS: { value: number; label: string }[] = [
  { value: 1, label: '1:1' },
  { value: 1.5, label: '1:1.5' },
  { value: 2, label: '1:2' },
];
