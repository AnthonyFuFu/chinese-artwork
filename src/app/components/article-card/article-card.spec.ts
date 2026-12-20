import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ArticleCard } from './article-card';

describe('ArticleCard', () => {
  let fixture: ComponentFixture<ArticleCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArticleCard],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ArticleCard);
    fixture.componentRef.setInput('item', {
      id: '1',
      title: '測試標題',
      content: '內容',
      type: 'exhibition',
      date: '2024-03-20',
      link: '/x',
    });
    await fixture.whenStable();
  });

  it('should render type label and title', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.type')?.textContent?.trim()).toBe('展覽');
    expect(el.querySelector('.title')?.textContent?.trim()).toBe('測試標題');
  });
});
