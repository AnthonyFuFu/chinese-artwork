import { TestBed } from '@angular/core/testing';
import { ErrorHandler } from '@angular/core';
import { App } from './app';
import { AppErrorHandler } from './services/app-error-handler';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [{ provide: ErrorHandler, useClass: AppErrorHandler }],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should apply the saved tone and fall back when it is unknown', () => {
    localStorage.setItem('theme', 'blue');
    TestBed.createComponent(App);
    expect(document.body.dataset['theme']).toBe('blue');

    TestBed.resetTestingModule();
    localStorage.setItem('theme', 'nope');
    TestBed.createComponent(App);
    expect(document.body.dataset['theme']).toBe('light');
    localStorage.removeItem('theme');
  });

  it('should tell the user when something unexpected breaks', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const fixture = TestBed.createComponent(App);
    const page = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    expect(page.querySelector('[role="alert"]')).toBeNull();

    TestBed.inject(ErrorHandler).handleError(new Error('boom'));
    await fixture.whenStable();
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('畫面發生問題');
  });
});
