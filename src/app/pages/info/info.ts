import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { PageHero } from '../../components/page-hero/page-hero';
import SITE_PAGES from '../../content/site_pages.json';

/** 說明頁：關於、聯繫、隱私與條款。文字放在 content/site_pages.json，和 iOS、Android 使用同一份 */
@Component({
  selector: 'app-info',
  imports: [PageHero, MatIconModule, RouterLink],
  templateUrl: './info.html',
  styleUrl: './info.css',
})
export class Info {
  readonly page = input.required({
    transform: (id: string) => {
      const page = SITE_PAGES.find((page) => page.id === id);
      if (!page) throw new Error(`site_pages.json 沒有 ${id} 頁`);
      return page;
    },
  });
}
