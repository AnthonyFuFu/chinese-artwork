import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CharacterRow } from './character-row';

// jsdom 沒有 ResizeObserver
globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as never;

describe('CharacterRow', () => {
  let component: CharacterRow;
  let fixture: ComponentFixture<CharacterRow>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CharacterRow]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CharacterRow);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('characters', []);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
