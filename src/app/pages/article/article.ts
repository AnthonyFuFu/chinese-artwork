import { Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ROUTE_URL } from '../../common/routes-url';
import { LoadState } from '../../components/load-state/load-state';
import { ContentService } from '../../services/content.service';
import { PageMeta } from '../../services/page-meta.service';
import { ArticleCard, TYPE_LABELS, formatArticleDate } from '../../components/article-card/article-card';

/** 文章詳細頁，最新消息（/news/:id）與精選專題（/featured/:id）共用 */
@Component({
  selector: 'app-article',
  imports: [RouterLink, MatIconModule, ArticleCard, LoadState],
  templateUrl: './article.html',
  styleUrl: './article.css',
})
export class Article {
  private readonly route = inject(ActivatedRoute);
  private readonly params = toSignal(this.route.paramMap);

  private readonly isNews = this.route.snapshot.data['collection'] === ROUTE_URL.NEWS;
  readonly news = inject(ContentService).news;
  private readonly articles = computed(() => {
    const base = this.isNews ? ROUTE_URL.NEWS : ROUTE_URL.FEATURED;
    return this.news.value().map((article) => ({ ...article, link: `/${base}/${article.id}` }));
  });
  readonly collectionLabel = this.isNews ? '最新消息' : '精選專題';

  readonly article = computed(() => this.articles().find(({ id }) => id === this.params()?.get('id')));
  readonly others = computed(() => this.articles().filter((article) => article !== this.article()).slice(0, 3));

  readonly typeLabel = computed(() => TYPE_LABELS[this.article()?.type ?? ''] ?? '公告');
  readonly formattedDate = computed(() => formatArticleDate(this.article()?.date ?? ''));

  constructor() {
    const pageMeta = inject(PageMeta);
    effect(() => {
      const article = this.article();
      if (article) pageMeta.update({ title: article.title, description: article.content, canonical: `/${ROUTE_URL.NEWS}/${article.id}` });
      else if (!this.news.loading() && !this.news.failed()) pageMeta.update({ title: '找不到這篇文章', noindex: true });
    });
  }
}
