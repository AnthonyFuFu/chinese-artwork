import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { FilterOption } from '../../common/models/item';
import { ArtworkCard } from '../../components/artwork-card/artwork-card';
import { FilterTabs } from '../../components/filter-tabs/filter-tabs';
import { LoadState } from '../../components/load-state/load-state';
import { PageHero } from '../../components/page-hero/page-hero';
import { ContentService } from '../../services/content.service';

@Component({
  selector: 'app-artwork',
  imports: [PageHero, ArtworkCard, FilterTabs, LoadState],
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
}
