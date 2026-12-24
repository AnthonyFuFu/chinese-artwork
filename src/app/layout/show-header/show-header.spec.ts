import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { ShowHeader } from './show-header';

describe('ShowHeader', () => {
  let component: ShowHeader;
  let fixture: ComponentFixture<ShowHeader>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShowHeader],
      providers: [provideRouter([{ path: '', children: [{ path: 'search', children: [] }, { path: 'artist', children: [] }] }])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShowHeader);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should search from both boxes and keep them in step with the url', async () => {
    const router = TestBed.inject(Router);
    const forms = () => Array.from(fixture.nativeElement.querySelectorAll('form') as NodeListOf<HTMLFormElement>);
    const submit = async (form: HTMLFormElement, text: string) => {
      form.querySelector('input')!.value = text;
      form.dispatchEvent(new Event('submit', { cancelable: true }));
      await fixture.whenStable();
    };
    await submit(forms()[0], '  ');
    expect(router.url).toBe('/');

    await submit(forms()[0], ' 蘇軾 ');
    expect(router.url).toBe(`/search?q=${encodeURIComponent('蘇軾')}`);
    expect(forms().map((form) => form.querySelector('input')!.value)).toEqual(['蘇軾', '蘇軾']);

    component.toggleMenu();
    await submit(forms()[1], '范寬');
    expect(component.menuOpen()).toBe(false);

    await router.navigateByUrl('/artist');
    await fixture.whenStable();
    expect(forms().map((form) => form.querySelector('input')!.value)).toEqual(['', '']);
  });
});
