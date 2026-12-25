import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Settings } from './settings';

describe('Settings', () => {
  let component: Settings;
  let fixture: ComponentFixture<Settings>;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(Settings);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should apply and remember the chosen tone', async () => {
    const radios: HTMLInputElement[] = Array.from(fixture.nativeElement.querySelectorAll('input[type=radio]'));
    expect(radios.map((radio) => radio.value)).toEqual(['light', 'white', 'blue', 'purple', 'pink', 'mineral', 'dark']);
    radios[5].click();
    expect(document.body.dataset['theme']).toBe('mineral');
    expect(localStorage.getItem('theme')).toBe('mineral');
  });

  it('should cap empty rows and remember the grid defaults', async () => {
    const press = async (label: string) => {
      const buttons: HTMLButtonElement[] = Array.from(fixture.nativeElement.querySelectorAll('app-grid-options button'));
      buttons.find((button) => (button.ariaLabel ?? button.getAttribute('aria-label') ?? button.textContent!.trim()) === label)!.click();
      await fixture.whenStable();
    };
    for (let i = 0; i < 5; i++) await press('減少行數');
    await press('無框');

    expect(component.grid()).toMatchObject({ rows: 3, emptyRows: 3, guide: 'none', centerLine: true });
    expect(JSON.parse(localStorage.getItem('gridDefaults')!)).toEqual(component.grid());
    expect(fixture.nativeElement.querySelector('[role=switch]')).toBeTruthy();

    await press('九宮格');
    expect(fixture.nativeElement.querySelector('[role=switch]')).toBeNull(); // 中心虛線只有無框才有
  });
});
