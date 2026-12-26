import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { Avatar } from '../../components/avatar/avatar';
import { LoadState } from '../../components/load-state/load-state';
import { styleNames } from '../../components/resident-card/resident-card';
import { ContentService } from '../../services/content.service';

/** 駐站藝術家的介紹與作品；從這裡開始和藝術家對話 */
@Component({
  selector: 'app-resident-artist',
  imports: [RouterLink, MatIconModule, DecimalPipe, Avatar, LoadState],
  templateUrl: './resident-artist.html',
  styleUrl: './resident-artist.css',
})
export class ResidentArtist {
  /** 網址的 ?id= */
  readonly id = input<string>();

  readonly data = inject(ContentService).residents;
  readonly artist = computed(() => this.data.value().find((artist) => String(artist.id) === this.id()));
  readonly names = computed(() => (this.artist() ? styleNames(this.artist()!) : ''));

  /** 載入失敗的圖片，改以題簽呈現 */
  private readonly broken = signal<ReadonlySet<string>>(new Set());

  images(images: string[]): string[] {
    return images.filter((image) => !this.broken().has(image));
  }

  onImageError(image: string): void {
    this.broken.update((broken) => new Set(broken).add(image));
  }
}
