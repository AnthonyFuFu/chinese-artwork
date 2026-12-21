import { Component, input } from '@angular/core';

/** 展示頁的頁首橫幅，與首頁 Banner 同一套視覺（圓角、水墨漸層、書法標題）。 */
@Component({
  selector: 'app-page-hero',
  templateUrl: './page-hero.html',
  styleUrl: './page-hero.css',
})
export class PageHero {
  readonly subtitle = input.required<string>();
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  /** 右側的裝飾大字 */
  readonly glyph = input.required<string>();
}
