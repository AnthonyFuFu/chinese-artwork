import { Component, input } from '@angular/core';
import { Params, RouterLink } from '@angular/router';
import { KEEP_SCROLL } from '../../common/constant';
import { FilterOption } from '../../common/models/item';

/** 以網址參數切換的篩選分頁，外觀與頁首導覽的分段按鈕一致。 */
@Component({
  selector: 'app-filter-tabs',
  imports: [RouterLink],
  templateUrl: './filter-tabs.html',
  styleUrl: './filter-tabs.css',
})
export class FilterTabs {
  readonly label = input.required<string>();
  /** 對應的網址參數名稱，例如 period → ?period=modern */
  readonly param = input.required<string>();
  readonly options = input.required<FilterOption[]>();
  readonly active = input.required<string | null>();

  protected readonly keepScroll = KEEP_SCROLL;

  /** 值為 null（全部）時會移除該網址參數 */
  protected paramsFor(option: FilterOption): Params {
    return { [this.param()]: option.value };
  }
}
