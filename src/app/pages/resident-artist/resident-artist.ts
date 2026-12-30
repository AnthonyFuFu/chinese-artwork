import { DecimalPipe } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ROUTE_URL } from '../../common/routes-url';
import { Avatar } from '../../components/avatar/avatar';
import { LoadState } from '../../components/load-state/load-state';
import { styleNames } from '../../components/resident-card/resident-card';
import { ContentService } from '../../services/content.service';
import { PageMeta } from '../../services/page-meta.service';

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

  constructor() {
    const pageMeta = inject(PageMeta);
    effect(() => {
      const artist = this.artist();
      if (artist) {
        pageMeta.update({
          title: artist.name,
          description: `駐站藝術家${artist.name}的介紹與作品。`,
          canonical: `/${ROUTE_URL.ARTIST}/${ROUTE_URL.RESIDENT}?id=${artist.id}`,
        });
      } else {
        // 沒有指定藝術家的網址沒有內容可以收錄
        pageMeta.update({ title: '駐站藝術家', canonical: `/${ROUTE_URL.ARTIST}`, noindex: true });
      }
    });
  }

  images(images: string[]): string[] {
    return images.filter((image) => !this.broken().has(image));
  }

  onImageError(image: string): void {
    this.broken.update((broken) => new Set(broken).add(image));
  }
}
