import { provideFakeApi } from '../../../testing/fake-api';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Index } from './index';

describe('Index', () => {
  let component: Index;
  let fixture: ComponentFixture<Index>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Index],
      providers: [provideRouter([]), provideFakeApi()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Index);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should link banners and featured articles from the api', () => {
    expect(component.banners.value()[0].buttonLink).toBe('/news/2');
    expect(component.cardItems().map(({ link }) => link)).toEqual(['/featured/1', '/featured/2', '/featured/3', '/featured/4']);
    expect(fixture.nativeElement.querySelectorAll('app-card app-article-card').length).toBe(4);
  });
});
