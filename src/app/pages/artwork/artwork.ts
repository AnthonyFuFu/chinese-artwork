import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { ARTWORKS } from '../../common/data/artworks';
import { FilterOption } from '../../common/models/item';
import { FilterTabs } from '../../components/filter-tabs/filter-tabs';
import { PageHero } from '../../components/page-hero/page-hero';

@Component({
  selector: 'app-artwork',
  imports: [PageHero, FilterTabs],
  templateUrl: './artwork.html',
  styleUrl: './artwork.css',
})
export class Artwork {
  readonly categoryOptions: FilterOption[] = [
    { value: null, label: '全部' },
    { value: 'painting', label: '繪畫' },
    { value: 'calligraphy', label: '書法' },
    { value: 'ceramics', label: '陶瓷' },
    { value: 'sculpture', label: '雕塑' },
  ];

  /** 目前的篩選條件，來自網址 ?category=；無法辨識時視為「全部」 */
  readonly category = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(
      map((params) => params.get('category')),
      map((value) => (this.categoryOptions.some((option) => option.value === value) ? value : null)),
    ),
    { initialValue: null },
  );

  readonly artworks = computed(() => ARTWORKS.filter((item) => !this.category() || item.category === this.category()));

  categoryLabel(category: string): string {
    return this.categoryOptions.find((option) => option.value === category)?.label ?? '';
  }
}
