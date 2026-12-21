import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PoemGrid } from '../../components/poem-grid/poem-grid';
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

  it('should use the grid defaults when a grid opens and cap empty rows', () => {
    component.updateGrid({ rows: 3, columns: 6, guide: 'nine', ratio: 2 });
    expect(component.grid().emptyRows).toBe(3);

    const grid = TestBed.createComponent(PoemGrid).componentInstance;
    expect([grid.columnsCount, grid.rowsCount, grid.guideStyle, grid.cellRatio]).toEqual([6, 3, 'nine', 2]);
  });
});
