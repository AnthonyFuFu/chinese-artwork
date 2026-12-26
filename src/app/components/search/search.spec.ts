import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Router, provideRouter } from '@angular/router';

import { Search } from './search';

describe('Search', () => {
  let component: Search;
  let fixture: ComponentFixture<Search>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Search],
      providers: [provideRouter([])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Search);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  const inputs = () => Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('input'));

  it('should have one box for the text and a one-line signature', async () => {
    expect(inputs().length).toBe(1);
    fixture.componentRef.setInput('param', 'sign');
    await fixture.whenStable();
    expect(inputs().map((input) => input.placeholder)).toEqual(['輸入落款的字']);
  });

  it('should let each line of the signature be written separately', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture.componentRef.setInput('param', 'sign');
    fixture.componentRef.setInput('lines', 2);
    await fixture.whenStable();
    ['丙午桂月', '某某書'].forEach((text, i) => {
      inputs()[i].value = text;
      inputs()[i].dispatchEvent(new Event('input'));
    });
    component.onSearch();
    expect(navigate.mock.calls[0][1]!.queryParams).toEqual({ sign: '丙午桂月/某某書' });
  });
});
