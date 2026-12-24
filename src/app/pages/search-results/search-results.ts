import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ArtistCard } from '../../components/artist-card/artist-card';
import { ArtworkCard } from '../../components/artwork-card/artwork-card';
import { LoadState } from '../../components/load-state/load-state';
import { PageHero } from '../../components/page-hero/page-hero';
import { ContentService } from '../../services/content.service';

/** 比對時忽略大小寫，並視「台」「臺」為同一個字 */
const normalize = (text: string) => text.toLowerCase().replaceAll('台', '臺');

/** 篩出每個關鍵字都有出現的項目，名稱符合的排在前面 */
function match<T>(items: T[], terms: string[], name: (item: T) => string, details: (item: T) => (string | null)[]): T[] {
  if (terms.length === 0) return [];
  const has = (text: string) => terms.every((term) => normalize(text).includes(term));
  const found = items.filter((item) => has([name(item), ...details(item)].join(' ')));
  return [...found.filter((item) => has(name(item))), ...found.filter((item) => !has(name(item)))];
}

@Component({
  selector: 'app-search-results',
  imports: [RouterLink, PageHero, LoadState, ArtistCard, ArtworkCard],
  templateUrl: './search-results.html',
  styleUrl: './search-results.css',
})
export class SearchResults {
  private readonly content = inject(ContentService);
  readonly artistData = this.content.artists;
  readonly artworkData = this.content.artworks;

  private readonly params = toSignal(inject(ActivatedRoute).queryParamMap);
  readonly query = computed(() => this.params()?.get('q')?.trim() ?? '');
  private readonly terms = computed(() => normalize(this.query()).split(/\s+/).filter(Boolean));

  readonly artists = computed(() =>
    match(this.artistData.value(), this.terms(), ({ name }) => name, ({ era, field, bio, works }) => [era, field, bio, ...works]),
  );
  readonly artworks = computed(() =>
    match(this.artworkData.value(), this.terms(), ({ title }) => title, (item) => [
      item.creator, item.era, item.categoryName, item.medium, item.collection,
    ]),
  );

  readonly ready = computed(() =>
    [this.artistData, this.artworkData].every((data) => !data.loading() && !data.failed()),
  );
  readonly summary = computed(() => {
    if (!this.query()) return '在上方輸入姓名、作品、朝代或典藏地，例如「蘇軾」、「北宋」、「故宮」。';
    return this.ready() ? `找到 ${this.artists().length} 位藝術家、${this.artworks().length} 件作品。` : '搜尋中…';
  });
}
