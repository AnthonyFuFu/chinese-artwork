import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ShowFooter } from './show-footer';

describe('ShowFooter', () => {
  let component: ShowFooter;
  let fixture: ComponentFixture<ShowFooter>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShowFooter],
      providers: [provideRouter([])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShowFooter);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
