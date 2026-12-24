import { Component, input } from '@angular/core';
import { ApiData } from '../../services/api.service';

/** API 資料的載入中與失敗狀態；載入成功時不顯示任何內容 */
@Component({
  selector: 'app-load-state',
  template: `
    @if (data().loading()) {
      <p class="state" role="status">載入中…</p>
    } @else if (data().failed()) {
      <p class="state" role="alert">
        目前無法取得資料，請稍後再試。
        <button type="button" class="ui-link" (click)="data().reload()">重新載入</button>
      </p>
    }
  `,
  styles: `
    .state {
      margin: 0;
      padding: 2.5rem 1.5rem;
      color: var(--ink-3);
      font-size: var(--text-sm);
      text-align: center;
    }
  `,
})
export class LoadState {
  readonly data = input.required<ApiData<unknown>>();
}
