import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { ARTISTS } from '../../common/data/artists';
import { FilterOption } from '../../common/models/item';
import { FilterTabs } from '../../components/filter-tabs/filter-tabs';
import { PageHero } from '../../components/page-hero/page-hero';

@Component({
  selector: 'app-artist',
  imports: [PageHero, FilterTabs],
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

  readonly artists = computed(() => ARTISTS.filter((item) => !this.period() || item.period === this.period()));
}
