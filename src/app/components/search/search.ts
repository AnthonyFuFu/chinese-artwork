import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ROUTE_URL } from '../../common/routes-url';
import { joinSignature, splitSignature } from '../../common/signature';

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
  /** 落款的行數，每一行一個輸入框；正文只有一個 */
  readonly lines = input<1 | 2>(1);
  protected readonly hints = computed(() => {
    if (this.param() === 'q') return ['輸入文字查字形'];
    return this.lines() === 2 ? ['落款第一行', '落款第二行'] : ['輸入落款的字'];
  });

  /** 每個輸入框的文字。與網址同步，重新整理或上一頁時搜尋框內容保持一致 */
  readonly terms = linkedSignal<string[]>(() => {
    const text = this.params()?.get(this.param()) ?? '';
    if (this.param() === 'q') return [text];
    const lines = splitSignature(text);
    return this.lines() === 2 ? lines : [lines.join('')];
  });

  protected setTerm(index: number, text: string): void {
    this.terms.update((terms) => terms.map((term, i) => (i === index ? text : term)));
  }

  onEnter(event: Event): void {
    const { isComposing, keyCode } = event as KeyboardEvent;
    // 注音 / 拼音選字時的 Enter 只是確認選字，不觸發搜尋（Safari 以 keyCode 229 表示）
    if (isComposing || keyCode === 229) return;
    this.onSearch();
  }

  onSearch(): void {
    const text = this.param() === 'q' ? this.terms()[0].trim() : joinSignature(this.terms());
    this.router.navigate([`/${ROUTE_URL.DICTIONARY}/${ROUTE_URL.CHARACTER}`], {
      queryParams: { [this.param()]: text || null },
      queryParamsHandling: 'merge', // 正文與落款各自保留
    });
  }
}
