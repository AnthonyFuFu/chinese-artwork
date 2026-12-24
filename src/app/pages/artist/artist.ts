import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { FilterOption } from '../../common/models/item';
import { FilterTabs } from '../../components/filter-tabs/filter-tabs';
import { LoadState } from '../../components/load-state/load-state';
import { PageHero } from '../../components/page-hero/page-hero';
import { ContentService } from '../../services/content.service';

@Component({
  selector: 'app-artist',
  imports: [PageHero, FilterTabs, LoadState],
  templateUrl: './artist.html',
  styleUrl: './artist.css',
})
export class Artist {
  readonly periodOptions: FilterOption[] = [
    { value: null, label: '全部' },
    { value: 'ancient', label: '古代' },
    { value: 'modern', label: '近現代' },
    { value: 'contemporary', label: '當代' },
  ];

  /** 目前的篩選條件，來自網址 ?period=；無法辨識時視為「全部」 */
  readonly period = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(
      map((params) => params.get('period')),
      map((value) => (this.periodOptions.some((option) => option.value === value) ? value : null)),
    ),
    { initialValue: null },
  );

  readonly data = inject(ContentService).artists;
  readonly artists = computed(() =>
    this.data.value().filter((item) => !this.period() || item.period === this.period()),
  );

  /** 圖片載入失敗的項目，改顯示姓氏大字 */
  readonly brokenImages = signal<string[]>([]);

  onImageError(id: string): void {
    this.brokenImages.update((ids) => [...ids, id]);
  }
}
