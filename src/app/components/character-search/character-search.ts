import { Component, inject, model } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CharacterService } from '../../services/character.service';
import { Search } from '../search/search';

@Component({
  selector: 'app-character-search',
  standalone: true,
  imports: [MatIconModule, Search],
  templateUrl: './character-search.html',
  styleUrl: './character-search.css',
})
export class CharacterSearch {
  /** 字典收錄的書體，由 API 提供 */
  readonly scriptStyles = inject(CharacterService).styles.value;

  /** 勾選的書體，可複選；空陣列代表全部 */
  readonly selected = model<string[]>([]);

  toggle(style: string): void {
    this.selected.update((selected) =>
      selected.includes(style) ? selected.filter((s) => s !== style) : [...selected, style],
    );
  }
}
