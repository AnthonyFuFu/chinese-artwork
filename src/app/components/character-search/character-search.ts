import { Component, inject, input, model } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { PART_OPTIONS } from '../../common/constant';
import { WritingPart } from '../../common/models/item';
import { CharacterService } from '../../services/character.service';
import { Search } from '../search/search';
import { Segmented } from '../segmented/segmented';

@Component({
  selector: 'app-character-search',
  standalone: true,
  imports: [MatIconModule, Search, Segmented],
  templateUrl: './character-search.html',
  styleUrl: './character-search.css',
})
export class CharacterSearch {
  /** 字典收錄的書體，由 API 提供 */
  readonly scriptStyles = inject(CharacterService).styles.value;

  /** 勾選的書體，可複選；空陣列代表全部 */
  readonly selected = model<string[]>([]);

  /** 有落款時，切換要輸入正文還是落款 */
  readonly hasSignature = input(false);
  /** 落款的行數；二行時各有一個輸入框 */
  readonly signatureLines = input<1 | 2>(1);
  readonly part = model<WritingPart>('body');
  protected readonly partOptions = PART_OPTIONS;

  toggle(style: string): void {
    this.selected.update((selected) =>
      selected.includes(style) ? selected.filter((s) => s !== style) : [...selected, style],
    );
  }
}
