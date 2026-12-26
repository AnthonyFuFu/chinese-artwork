import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { FilterOption } from '../../common/models/item';
import { ArtistCard } from '../../components/artist-card/artist-card';
import { FilterTabs } from '../../components/filter-tabs/filter-tabs';
import { LoadState } from '../../components/load-state/load-state';
import { PageHero } from '../../components/page-hero/page-hero';
import { ResidentCard } from '../../components/resident-card/resident-card';
import { ContentService } from '../../services/content.service';

@Component({
  selector: 'app-artist',
  imports: [PageHero, ArtistCard, ResidentCard, FilterTabs, LoadState],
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

  private readonly content = inject(ContentService);
  readonly residents = this.content.residents.value;
  readonly data = this.content.artists;
  readonly artists = computed(() =>
    this.data.value().filter((item) => !this.period() || item.period === this.period()),
  );
}
