import { Component, computed, input } from '@angular/core';
import { FontSelection, GuideStyle } from '../../common/models/item';
import { PaperCell, PaperLayout } from '../../common/paper';

/** 把版面畫成一張 SVG，寬度由外層決定 */
@Component({
  selector: 'app-paper',
  templateUrl: './paper.html',
  styleUrl: './paper.css',
})
export class Paper {
  readonly layout = input.required<PaperLayout>();
  /** 索引即書寫順序，與 layout.cells 對應 */
  readonly fonts = input.required<(FontSelection | null)[]>();
  readonly guide = input.required<GuideStyle>();
  readonly isCouplet = input.required<boolean>();

  protected readonly label = computed(() => {
    const filled = this.fonts().slice(0, this.layout().cells.length).filter(Boolean).length;
    return `${this.isCouplet() ? '春聯' : '集字格'}，已填 ${filled} 個字`;
  });

  /** 十字格一條、九宮格兩條，橫直相同 */
  private readonly fractions = computed(() => ({ cross: [1 / 2], nine: [1 / 3, 2 / 3], none: [] })[this.guide()]);

  protected guidePath({ x, y, width, height }: PaperCell): string {
    return this.fractions()
      .map((f) => `M${x + width * f} ${y}v${height}M${x} ${y + height * f}h${width}`)
      .join('');
  }
}
