import { Component, computed, input } from '@angular/core';
import { FontSelection, GuideStyle, SealKind } from '../../common/models/item';
import { PaperCell, PaperLayout, SEAL_CLEARANCE, SealPlace } from '../../common/paper';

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
  readonly signature = input<(FontSelection | null)[]>([]);
  /** 落款每個字的位置，與 signature 對應；放不下的為 null */
  readonly signatureCells = input<(PaperCell | null)[]>([]);
  /** 要蓋的印章與圖片 */
  readonly seals = input<SealPlace[]>([]);
  readonly sealImages = input<Record<SealKind, string> | null>(null);
  readonly guide = input.required<GuideStyle>();
  readonly isCouplet = input.required<boolean>();

  protected readonly clearance = SEAL_CLEARANCE;

  protected readonly label = computed(() => {
    return `${this.isCouplet() ? '春聯' : '集字格'}，已填 ${this.glyphs().length} 個字`;
  });

  /** 選好字形、也放得下的字，包含落款 */
  protected readonly glyphs = computed(() => {
    const place = (cells: (PaperCell | null)[], fonts: (FontSelection | null)[]) =>
      cells.flatMap((cell, i) => (cell && fonts[i] ? [{ cell, font: fonts[i] }] : []));
    return [...place(this.layout().cells, this.fonts()), ...place(this.signatureCells(), this.signature())];
  });

  /** 十字格一條、九宮格兩條，橫直相同 */
  private readonly fractions = computed(() => ({ cross: [1 / 2], nine: [1 / 3, 2 / 3], none: [] })[this.guide()]);

  protected guidePath({ x, y, width, height }: PaperCell): string {
    return this.fractions()
      .map((f) => `M${x + width * f} ${y}v${height}M${x} ${y + height * f}h${width}`)
      .join('');
  }
}
