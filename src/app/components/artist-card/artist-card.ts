import { Component, input, signal } from '@angular/core';
import { ArtistItem } from '../../common/models/item';

@Component({
  selector: 'app-artist-card',
  templateUrl: './artist-card.html',
  styleUrl: './artist-card.css',
})
export class ArtistCard {
  readonly artist = input.required<ArtistItem>();

  /** 圖片載入失敗時，改顯示姓氏大字 */
  protected readonly imageFailed = signal(false);
}
