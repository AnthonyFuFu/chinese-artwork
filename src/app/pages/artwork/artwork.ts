import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { FilterOption } from '../../common/models/item';
import { FilterTabs } from '../../components/filter-tabs/filter-tabs';
import { LoadState } from '../../components/load-state/load-state';
import { PageHero } from '../../components/page-hero/page-hero';
import { ContentService } from '../../services/content.service';

@Component({
  selector: 'app-artwork',
  imports: [PageHero, FilterTabs, LoadState],
  templateUrl: './artwork.html',
  styleUrl: './artwork.css',
})
export class Artwork {
  readonly data = inject(ContentService).artworks;

  /** 有作品的分類，順序依作品出現的先後 */
  readonly categoryOptions = computed<FilterOption[]>(() => [
    { value: null, label: '全部' },
    ...Array.from(
      new Map(this.data.value().map(({ category, categoryName }) => [category, categoryName])),
      ([value, label]) => ({ value, label }),
    ),
  ]);

  private readonly params = toSignal(inject(ActivatedRoute).queryParamMap);

  /** 目前的篩選條件，來自網址 ?category=；無法辨識時視為「全部」 */
  readonly category = computed(() => {
    const value = this.params()?.get('category') ?? null;
    return this.categoryOptions().some((option) => option.value === value) ? value : null;
  });

  readonly artworks = computed(() =>
    this.data.value().filter((item) => !this.category() || item.category === this.category()),
  );

  /** 圖片載入失敗的項目，改顯示題簽封面 */
  readonly brokenImages = signal<string[]>([]);

  onImageError(id: string): void {
    this.brokenImages.update((ids) => [...ids, id]);
  }
}
