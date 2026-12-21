import { Component, model } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Search } from '../search/search';

@Component({
  selector: 'app-character-search',
  standalone: true,
  imports: [MatIconModule, Search],
  templateUrl: './character-search.html',
  styleUrl: './character-search.css',
})
export class CharacterSearch {
  readonly scriptStyles = ['篆書', '隸書', '草書', '楷書', '行書'];

  /** 勾選的書體，可複選；空陣列代表全部 */
  readonly selected = model<string[]>([]);

  toggle(style: string): void {
    this.selected.update((selected) =>
      selected.includes(style) ? selected.filter((s) => s !== style) : [...selected, style],
    );
  }
}
