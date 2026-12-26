import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GridSettings } from '../../common/models/item';
import { paperLayout } from '../../common/paper';
import { DEFAULT_GRID } from '../../services/account.service';
import { PoemGrid } from './poem-grid';

// jsdom 沒有 ResizeObserver
globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as never;

describe('PoemGrid', () => {
  let fixture: ComponentFixture<PoemGrid>;
  let settings: GridSettings;
  const page = () => fixture.nativeElement as HTMLElement;

  const apply = async (next: GridSettings) => {
    settings = next;
    fixture.componentRef.setInput('settings', next);
    fixture.componentRef.setInput('layout', paperLayout(next));
    await fixture.whenStable();
  };
  const press = async (label: string) => {
    const buttons = Array.from(page().querySelectorAll('button'));
    buttons.find((button) => button.textContent!.trim().endsWith(label) || button.getAttribute('aria-label') === label)!.click();
    await fixture.whenStable();
    await apply(settings);
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(PoemGrid);
    fixture.componentInstance.settings.subscribe((next) => (settings = next));
    fixture.componentRef.setInput('fonts', [{ character: '永', fontName: '楷書', imageUrl: 'data:,' }, null]);
    await apply(DEFAULT_GRID);
  });

  it('should switch the guide without clearing filled cells', async () => {
    await press('設定');
    await press('九宮格');
    expect(settings.guide).toBe('nine');
    expect(page().querySelectorAll('.frame').length).toBeGreaterThan(0);

    await press('無框');
    expect(page().querySelectorAll('.frame, .guide').length).toBe(0);
    expect(page().querySelectorAll('.center-line').length).toBe(DEFAULT_GRID.columns);
    expect(page().querySelectorAll('image').length).toBe(1);
  });

  it('should switch to couplets and report characters that do not fit', async () => {
    await press('春聯');
    expect(settings.paper).toBe('couplet');
    expect(page().querySelectorAll('.halo').length).toBe(18);
    expect(page().querySelectorAll('image').length).toBe(1);

    await apply({ ...settings, couplet: 'four', strips: 1 });
    fixture.componentRef.setInput('fonts', Array(6).fill(null));
    await fixture.whenStable();
    expect(page().querySelector('.overflow-hint')!.textContent).toContain('2 個字放不下');
  });

  it('should collapse into a bar that shows the progress', async () => {
    await press('收合');
    expect(page().querySelector('.bar-count')!.textContent).toBe('1 / 28');
    await press('展開集字格');
    expect(page().querySelector('.bar')).toBeNull();
  });

  it('should offer signature options and make room for it', async () => {
    await apply({ ...DEFAULT_GRID, emptyRows: 0 });
    await press('設定');
    const toggle = Array.from(page().querySelectorAll('label')).find((label) => label.textContent!.trim() === '落款')!.querySelector('input')!;
    toggle.click();
    await fixture.whenStable();
    await apply(settings);
    expect(settings).toMatchObject({ signature: true, emptyRows: DEFAULT_GRID.emptyRows });
    expect(page().querySelectorAll('.center-line').length).toBe(1);

    await press('二行');
    expect(page().querySelectorAll('.center-line').length).toBe(2);
    await press('一行');
    fixture.componentRef.setInput('signature', Array(12).fill(null));
    fixture.componentRef.setInput('signatureLengths', [12]);
    await fixture.whenStable();
    expect(page().querySelector('.overflow-hint')!.textContent).toContain('落款還有 3 個字放不下');

    await press('二行');
    fixture.componentRef.setInput('signatureLengths', [9, 3]);
    await fixture.whenStable();
    expect(page().querySelector('.overflow-hint')!.textContent).toContain('落款第一行還有 1 個字放不下，請移到第二行');
  });
});
