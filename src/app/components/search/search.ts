import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ROUTE_URL } from '../../common/routes-url';

@Component({
  selector: 'app-search',
  standalone: true, // 如果你使用的是 standalone 元件
  imports: [FormsModule, MatIconModule], // 導入 FormsModule
  templateUrl: './search.html',
  styleUrl: './search.css',
})
export class Search {
  private readonly router = inject(Router);
  private readonly params = toSignal(inject(ActivatedRoute).queryParamMap);

  /** 文字放在網址的哪個參數：q 為正文，sign 為落款 */
  readonly param = input<'q' | 'sign'>('q');
  protected readonly hint = computed(() => (this.param() === 'q' ? '輸入文字查字形' : '輸入落款的字'));

  /** 與網址同步，重新整理或上一頁時搜尋框內容保持一致 */
  readonly searchTerm = linkedSignal(() => this.params()?.get(this.param()) ?? '');

  onEnter(event: Event): void {
    const { isComposing, keyCode } = event as KeyboardEvent;
    // 注音 / 拼音選字時的 Enter 只是確認選字，不觸發搜尋（Safari 以 keyCode 229 表示）
    if (isComposing || keyCode === 229) return;
    this.onSearch();
  }

  onSearch(): void {
    this.router.navigate([`/${ROUTE_URL.DICTIONARY}/${ROUTE_URL.CHARACTER}`], {
      queryParams: { [this.param()]: this.searchTerm().trim() || null },
      queryParamsHandling: 'merge', // 正文與落款各自保留
    });
  }
}
