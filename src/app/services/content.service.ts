import { Injectable, computed } from '@angular/core';
import { ArticleItem, ArtistItem, ArtworkItem, BannerItem, ResidentArtistItem } from '../common/models/item';
import { ROUTE_URL } from '../common/routes-url';
import { ApiService } from './api.service';

type WithImage = { id: number; imageUrl: string | null };
type BannerResponse = Omit<BannerItem, 'id' | 'imageUrl' | 'buttonLink'> & WithImage & { newsId: number };

/** 展示頁的內容：橫幅、最新消息、藝術家與作品 */
@Injectable({ providedIn: 'root' })
export class ContentService extends ApiService {
  readonly news = this.list<ArticleItem>('api/news');
  readonly artists = this.list<ArtistItem>('api/famousArtist');
  readonly artworks = this.list<ArtworkItem>('api/famousArtwork');

  private readonly residentData = this.load<ResidentArtistItem[]>(() => 'api/resident-artist', []);
  /** 可以聯絡的駐站藝術家與他們展示中的作品 */
  readonly residents = {
    ...this.residentData,
    value: computed(() =>
      this.residentData.value().map((artist): ResidentArtistItem => ({
        ...artist,
        imageUrl: this.imageUrl(artist.imageUrl),
        works: artist.works.map((work) => ({ ...work, images: work.images.map((path) => this.imageUrl(path)!) })),
      })),
    ),
  };

  private readonly bannerData = this.load<BannerResponse[]>(() => 'api/news/banners', []);
  readonly banners = {
    ...this.bannerData,
    value: computed(() =>
      this.bannerData.value().map(({ newsId, ...banner }): BannerItem => ({
        ...banner,
        id: String(banner.id),
        imageUrl: this.imageUrl(banner.imageUrl),
        buttonLink: `/${ROUTE_URL.NEWS}/${newsId}`,
      })),
    ),
  };

  private list<T extends { id: string; imageUrl?: string }>(endpoint: string) {
    const data = this.load<(Omit<T, 'id' | 'imageUrl'> & WithImage)[]>(() => endpoint, []);
    return {
      ...data,
      value: computed(() =>
        data.value().map((item) => ({ ...item, id: String(item.id), imageUrl: this.imageUrl(item.imageUrl) }) as unknown as T),
      ),
    };
  }
}
