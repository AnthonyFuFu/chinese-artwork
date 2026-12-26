import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { bannerFor, coupletSettings, coupletText, findCouplets } from '../../common/couplet';
import { CoupletItem } from '../../common/models/item';
import { LoadState } from '../../components/load-state/load-state';
import { AccountService } from '../../services/account.service';
import { CharacterService } from '../../services/character.service';
import { CoupletService } from '../../services/couplet.service';

/** 類別為橫批的，可以搭配其他春聯 */
const BANNER_KIND = '橫批';

/** 查春聯的文字，帶進字典的春聯紙；每個字的字形仍由使用者挑選 */
@Component({
  selector: 'app-couplet',
  imports: [FormsModule, RouterLink, MatIconModule, LoadState],
  templateUrl: './couplet.html',
  styleUrl: './couplet.css',
})
export class Couplet {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly characterService = inject(CharacterService);
  private readonly account = inject(AccountService);

  readonly data = inject(CoupletService).couplets;

  /** 篩選條件放在網址 ?find=&kind=&banner=，從字典回來時還在 */
  private readonly params = toSignal(this.route.queryParamMap);
  readonly find = computed(() => this.params()?.get('find') ?? '');
  readonly kinds = computed(() => [...new Set(this.data.value().map(({ type }) => type))]);
  readonly kind = computed(() => this.kinds().find((kind) => kind === this.params()?.get('kind')) ?? null);

  readonly banners = computed(() => this.data.value().filter(({ type }) => type === BANNER_KIND).map(({ upper }) => upper));
  /** 選來搭配的橫批；null 為不指定 */
  readonly banner = computed(() => this.banners().find((banner) => banner === this.params()?.get('banner')) ?? null);

  readonly results = computed(() =>
    findCouplets(this.data.value(), this.kind(), this.find()).map((item) => {
      const banner = bannerFor(item, this.banner());
      return { ...item, banner, text: coupletText(item, banner) };
    }),
  );
  /** 結果裡有上下聯時，才需要選橫批 */
  readonly needsBanner = computed(() => this.results().some(({ lower }) => lower));

  protected search(text: string): void {
    this.router.navigate([], { relativeTo: this.route, queryParams: { find: text || null }, queryParamsHandling: 'merge', replaceUrl: true });
  }

  /** 換成放得下這副春聯的紙 */
  protected usePaper(couplet: CoupletItem, banner: string): void {
    const settings = this.characterService.adjustedGrid() ?? this.account.gridDefaults();
    this.characterService.adjustedGrid.set(coupletSettings(settings, couplet, banner));
  }
}
