import { provideFakeApi } from '../../../testing/fake-api';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { CharacterSearch } from './character-search';

describe('CharacterSearch', () => {
  let component: CharacterSearch;
  let fixture: ComponentFixture<CharacterSearch>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CharacterSearch],
      providers: [provideRouter([]), provideFakeApi()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CharacterSearch);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
