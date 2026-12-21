import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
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

  readonly searchTerm = signal('');

  constructor() {
    // 與網址的 ?q= 同步，重新整理或上一頁時搜尋框內容保持一致
    inject(ActivatedRoute)
      .queryParamMap.pipe(takeUntilDestroyed())
      .subscribe((params) => this.searchTerm.set(params.get('q') ?? ''));
  }

  onEnter(event: Event): void {
    const { isComposing, keyCode } = event as KeyboardEvent;
    // 注音 / 拼音選字時的 Enter 只是確認選字，不觸發搜尋（Safari 以 keyCode 229 表示）
    if (isComposing || keyCode === 229) return;
    this.onSearch();
  }

  onSearch(): void {
    this.router.navigate([`/${ROUTE_URL.DICTIONARY}/${ROUTE_URL.CHARACTER}`], {
      queryParams: { q: this.searchTerm().trim() || null },
    });
  }
}
