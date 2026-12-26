import { Component, computed, model } from '@angular/core';
import { BANNER_OPTIONS, COUPLET_OPTIONS, GRID_LIMITS, GUIDE_OPTIONS, RATIO_OPTIONS, SIGNATURE_LINE_OPTIONS } from '../../common/constant';
import { GridSettings } from '../../common/models/item';
import { DEFAULT_GRID } from '../../services/account.service';
import { Segmented } from '../segmented/segmented';
import { Stepper } from '../stepper/stepper';

/** 集字格與春聯的調整項目；字典的面板與帳號設定共用 */
@Component({
  selector: 'app-grid-options',
  imports: [Segmented, Stepper],
  templateUrl: './grid-options.html',
  styleUrl: './grid-options.css',
})
export class GridOptions {
  readonly settings = model.required<GridSettings>();

  protected readonly guideOptions = GUIDE_OPTIONS;
  protected readonly ratioOptions = RATIO_OPTIONS;
  protected readonly coupletOptions = COUPLET_OPTIONS;
  protected readonly bannerOptions = BANNER_OPTIONS;
  protected readonly signatureLineOptions = SIGNATURE_LINE_OPTIONS;
  protected readonly limits = GRID_LIMITS;
  protected readonly sizes = computed(() => {
    const { rows } = this.settings();
    return [
      { key: 'columns', label: '列數', min: GRID_LIMITS.columns[0], max: GRID_LIMITS.columns[1] },
      { key: 'rows', label: '行數', min: GRID_LIMITS.rows[0], max: GRID_LIMITS.rows[1] },
      { key: 'emptyRows', label: '空白行', min: GRID_LIMITS.emptyRows[0], max: rows },
    ] as const;
  });

  protected setSize(key: 'columns' | 'rows' | 'emptyRows', value: number): void {
    this.update({ [key]: value });
  }

  /** 落款寫在空白行；還沒有留空白時先留幾行 */
  protected toggleSignature(): void {
    const { signature, emptyRows } = this.settings();
    this.update({ signature: !signature, emptyRows: signature ? emptyRows : emptyRows || DEFAULT_GRID.emptyRows });
  }

  update(change: Partial<GridSettings>): void {
    const settings = { ...this.settings(), ...change };
    settings.emptyRows = Math.min(settings.emptyRows, settings.rows); // 空白行不可超過行數
    this.settings.set(settings);
  }
}
