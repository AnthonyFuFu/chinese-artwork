import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Params, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { findAliases } from '../../common/month-alias';
import { LoadState } from '../../components/load-state/load-state';
import { hasSignature } from '../../common/paper';
import { AccountService } from '../../services/account.service';
import { CharacterService } from '../../services/character.service';
import { MonthAliasService } from '../../services/month-alias.service';

/** 查月份、季節、節氣與每一天的雅稱，點一個就帶到字典 */
@Component({
  selector: 'app-month-alias',
  imports: [FormsModule, RouterLink, MatIconModule, LoadState],
  templateUrl: './month-alias.html',
  styleUrls: ['../couplet/couplet.css', './month-alias.css'],
})
export class MonthAlias {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly characterService = inject(CharacterService);
  private readonly account = inject(AccountService);

  readonly data = inject(MonthAliasService).groups;

  /** 條件放在網址 ?period=&alias=，從字典回來時還在 */
  private readonly params = toSignal(this.route.queryParamMap);
  readonly find = computed(() => this.params()?.get('alias') ?? '');
  /** 十二個月與季節、其他 */
  readonly periods = computed(() => [...new Set(this.data.value().map(({ period }) => period))]);
  /** 正在看的月份，沒有選過就是第一個；輸入文字時查全部，為 null */
  readonly period = computed(() => {
    if (this.find().trim()) return null;
    return this.periods().find((period) => period === this.params()?.get('period')) ?? this.periods()[0] ?? null;
  });

  readonly results = computed(() => {
    const period = this.period();
    return period === null ? findAliases(this.data.value(), this.find()) : this.data.value().filter((group) => group.period === period);
  });
  readonly count = computed(() => this.results().reduce((sum, { names }) => sum + names.length, 0));

  /** 集字格開啟落款時，雅稱接在落款的文字後面，不換掉正文 */
  readonly toSignature = computed(() => hasSignature(this.characterService.adjustedGrid() ?? this.account.gridDefaults()));

  protected textFor(name: string): Params {
    return this.toSignature() ? { sign: (this.params()?.get('sign') ?? '') + name } : { q: name };
  }

  protected search(text: string): void {
    this.router.navigate([], { relativeTo: this.route, queryParams: { alias: text || null }, queryParamsHandling: 'merge', replaceUrl: true });
  }
}
