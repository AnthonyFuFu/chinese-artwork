import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { map } from 'rxjs';
import { CharacterSearch } from './../../components/character-search/character-search';
import { CharacterRow } from './../../components/character-row/character-row';
import { LoadState } from '../../components/load-state/load-state';
import { PoemGrid } from '../../components/poem-grid/poem-grid';
import { FontSelection, GridSettings } from '../../common/models/item';
import { paperLayout } from '../../common/paper';
import { AccountService } from '../../services/account.service';
import { CharacterService } from '../../services/character.service';

@Component({
  selector: 'app-dictionary',
  standalone: true, // 如果使用獨立組件
  imports: [RouterLink, MatIconModule, CharacterSearch, CharacterRow, PoemGrid, LoadState],
  templateUrl: './dictionary.html',
  styleUrl: './dictionary.css',
})
export class Dictionary {
  private readonly characterService = inject(CharacterService);
  private readonly account = inject(AccountService);

  readonly examples = ['永字八法', '天地玄黃', '上善若水'];

  /** 搜尋框輸入的文字，來自網址 ?q= */
  readonly query = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(map((params) => params.get('q') ?? '')),
    { initialValue: '' },
  );

  readonly data = this.characterService.search(this.query);
  readonly characters = this.data.value;

  readonly categories = this.characterService.categories;

  /** 依字體分類篩選後要列出的字形；只影響清單，不影響已填進集字格的字 */
  readonly rows = computed(() => {
    const categories = this.categories();
    if (categories.length === 0) return this.characters();
    return this.characters().map((item) => ({
      ...item,
      fonts: item.fonts.filter(({ category }) => categories.includes(category)),
    }));
  });

  /**
   * 每一列選到的字形；第 N 列固定對應集字格的第 N 格。
   * 改變搜尋文字後，只有同位置且同一個字的選擇仍然有效。
   */
  readonly selections = computed(() => {
    const saved = this.characterService.selections();
    return this.characters().map(({ character }, index) =>
      saved[index]?.character === character ? saved[index] : null,
    );
  });

  readonly gridSettings = computed(() => this.characterService.adjustedGrid() ?? this.account.gridDefaults());
  readonly layout = computed(() => paperLayout(this.gridSettings()));
  /** 每一列在紙上的位置，例如「第 1 格」「上聯 第 1 字」 */
  readonly positions = computed(() => this.layout().cells.map(({ label }) => label));

  readonly selectedCount = computed(() => this.selections().filter(Boolean).length);

  adjustGrid(settings: GridSettings): void {
    this.characterService.adjustedGrid.set(settings);
  }

  onFontSelected({ index, font }: { index: number; font: FontSelection }): void {
    this.characterService.selections.set(this.selections().map((s, i) => (i === index ? font : s)));
  }
}
