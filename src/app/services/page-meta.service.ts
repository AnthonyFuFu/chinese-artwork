import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, RouterStateSnapshot, TitleStrategy } from '@angular/router';

/** 正式網址；分享與搜尋服務需要完整網址 */
const SITE_URL = 'https://anthonyfufu.github.io/chinese-artwork';
const SITE_NAME = '墨山河';
const DEFAULT_TITLE = '墨山河｜書法字典與集字格';
const DEFAULT_DESCRIPTION = '查歷代書法字形、排集字格與春聯，也能欣賞名家名作與詩詞，並查月份雅稱、寫落款。';

export interface PageInfo {
  /** 頁面名稱；沒有填就使用網站的標題 */
  title?: string;
  description?: string;
  /** 主要網址的路徑；同一份內容有多個網址時要填 */
  canonical?: string;
  /** 個人頁面與搜尋結果不讓搜尋引擎收錄 */
  noindex?: boolean;
}

/** 每一頁的標題、說明與主要網址；路由提供預設值，文章等頁面讀到資料後再用 update 換成實際內容 */
@Injectable({ providedIn: 'root' })
export class PageMeta extends TitleStrategy {
  private readonly document = inject(DOCUMENT);
  private readonly titleService = inject(Title);
  private readonly meta = inject(Meta);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    let route: ActivatedRouteSnapshot = snapshot.root;
    while (route.firstChild) route = route.firstChild;
    const { description, canonical, noindex } = route.data as PageInfo;
    // 同一篇文章在最新消息與精選專題各有一個網址，以最新消息為主
    const path = snapshot.url.split(/[?#]/)[0].replace(/^\/featured\//, '/news/');
    this.update({ title: this.buildTitle(snapshot), description, noindex, canonical: canonical ?? path });
  }

  update({ title, description = DEFAULT_DESCRIPTION, canonical = '', noindex = false }: PageInfo): void {
    const fullTitle = title ? `${title}｜${SITE_NAME}` : DEFAULT_TITLE;
    this.titleService.setTitle(fullTitle);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:description', content: description });
    if (noindex) this.meta.updateTag({ name: 'robots', content: 'noindex' });
    else this.meta.removeTag('name="robots"');

    const url = pageUrl(canonical);
    this.meta.updateTag({ property: 'og:url', content: url });
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }
}

/** GitHub Pages 的每一頁都是資料夾，網址以斜線結尾才不會再轉址一次 */
function pageUrl(path: string): string {
  const [pathname, query] = path.replace(/^\/|\/$/g, '').split('?');
  return `${SITE_URL}/${pathname ? `${pathname}/` : ''}${query ? `?${query}` : ''}`;
}
