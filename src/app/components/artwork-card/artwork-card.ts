import { Component, input, signal } from '@angular/core';
import { ArtworkItem } from '../../common/models/item';

@Component({
  selector: 'app-artwork-card',
  templateUrl: './artwork-card.html',
  styleUrl: './artwork-card.css',
})
export class ArtworkCard {
  readonly artwork = input.required<ArtworkItem>();

  /** 圖片載入失敗時，改顯示題簽封面 */
  protected readonly imageFailed = signal(false);
}
