import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LeftSideBar } from './left-side-bar';

describe('LeftSideBar', () => {
  let component: LeftSideBar;
  let fixture: ComponentFixture<LeftSideBar>;

  beforeEach(async () => {
    // jsdom 沒有 matchMedia
    window.matchMedia ??= (() => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as never;
    await TestBed.configureTestingModule({
      imports: [LeftSideBar],
      providers: [provideRouter([])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LeftSideBar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
