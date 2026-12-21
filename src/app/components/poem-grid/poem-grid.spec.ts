import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoemGrid } from './poem-grid';

describe('PoemGrid', () => {
  let component: PoemGrid;
  let fixture: ComponentFixture<PoemGrid>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PoemGrid]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PoemGrid);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should switch guide style and ratio without clearing filled cells', async () => {
    const grid: HTMLElement = fixture.nativeElement.querySelector('.grid-container');
    const click = (label: string) =>
      Array.from<HTMLButtonElement>(fixture.nativeElement.querySelectorAll('.segment'))
        .find((button) => button.textContent?.trim() === label)!
        .click();
    fixture.componentRef.setInput('fonts', [{ character: '永', fontName: '楷書', imageUrl: 'data:,' }]);
    await fixture.whenStable();

    click('九宮格');
    click('1:1.5');
    await fixture.whenStable();

    expect(grid.classList.contains('guide-nine')).toBe(true);
    expect(grid.style.getPropertyValue('--cell-ratio')).toBe('1.5');
    expect(grid.querySelectorAll('img').length).toBe(1);

    click('十字格');
    click('1:2');
    await fixture.whenStable();

    expect(grid.classList.contains('guide-nine')).toBe(false);
    expect(grid.style.getPropertyValue('--cell-ratio')).toBe('2');
  });

  it('should keep fonts when regenerating and report characters that do not fit', async () => {
    const font = (n: number) => ({ character: '永', fontName: `${n}`, imageUrl: `data:,${n}` });
    fixture.componentRef.setInput('fonts', [font(1), null, font(3)]);
    await fixture.whenStable();

    component.columnsCount = 1;
    component.rowsCount = 2;
    component.emptyRowsCount = 0;
    component.onGenerateClick();

    const cells: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('.grid-item'));
    expect(cells.map((cell) => cell.querySelector('img')?.getAttribute('src'))).toEqual(['data:,1', undefined]);
    expect(component.overflowCount).toBe(1);
  });
});
