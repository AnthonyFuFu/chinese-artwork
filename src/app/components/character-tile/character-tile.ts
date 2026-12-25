import { Component, input } from '@angular/core';

/**
 * 朱絲十字格裡的大字，尺寸由外層以 --tile-size 決定。
 * 字畫在 SVG 裡、跟著格子縮放，系統字體放大時才不會超出格子。
 */
@Component({
  selector: 'app-character-tile',
  template: `<svg viewBox="0 0 84 84"><path d="M42 0V84M0 42H84"/><text x="42" y="42">{{ character() }}</text></svg>`,
  styleUrl: './character-tile.css',
  host: { 'aria-hidden': 'true' },
})
export class CharacterTile {
  readonly character = input.required<string>();
}
