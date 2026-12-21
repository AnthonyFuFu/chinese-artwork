import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { CardItem, NewsItem } from '../../common/models/item';

/** 文章類型對應的中文標籤 */
export const TYPE_LABELS: Record<string, string> = {
  event: '活動',
  news: '消息',
  exhibition: '展覽',
  update: '更新',
};

export function formatArticleDate(date: string): string {
  return new Date(date).toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' });
}

/**
 * 共用的文章卡片（純展示元件）。
 * 最新消息輪播（News）與卡片網格（Card）都使用它，確保兩處視覺一致。
 */
@Component({
  selector: 'app-article-card',
  standalone: true,
  imports: [RouterLink, MatIconModule],
  templateUrl: './article-card.html',
  styleUrl: './article-card.css',
})
export class ArticleCard {
  readonly item = input.required<NewsItem | CardItem>();
  /** 圖片載入失敗時的替代圖 */
  readonly fallbackImage = input('assets/images/news/news1.jpg');

  readonly typeLabel = computed(() => TYPE_LABELS[this.item().type] ?? '公告');

  readonly formattedDate = computed(() => formatArticleDate(this.item().date));

  handleImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    // 避免替代圖也失敗時無限觸發
    if (!img.src.endsWith(this.fallbackImage())) {
      img.src = this.fallbackImage();
    }
  }
}
