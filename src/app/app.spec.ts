import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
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
});
