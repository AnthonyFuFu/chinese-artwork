import { Component, WritableSignal, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { CharacterSearch } from './../../components/character-search/character-search';
import { CharacterRow } from './../../components/character-row/character-row';
import { LoadState } from '../../components/load-state/load-state';
import { PoemGrid } from '../../components/poem-grid/poem-grid';
import { FontSelection, GridSettings, WritingPart } from '../../common/models/item';
import { hasSignature, paperLayout, placeSignature } from '../../common/paper';
import { signatureLengths } from '../../common/signature';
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

  readonly member = this.account.member;

  readonly examples = ['永字八法', '天地玄黃', '上善若水'];

  private readonly params = toSignal(inject(ActivatedRoute).queryParamMap);

  /** 正文與落款各有自己的文字與選字；文字來自網址 ?q= 與 ?sign= */
  private readonly body = this.writing('q', this.characterService.selections);
  private readonly signature = this.writing('sign', this.characterService.signatureSelections);

  readonly gridSettings = computed(() => this.characterService.adjustedGrid() ?? this.account.gridDefaults());
  readonly layout = computed(() => paperLayout(this.gridSettings()));
  readonly hasSignature = computed(() => hasSignature(this.gridSettings()));

  /** 落款每一行的字數 */
  readonly signatureLengths = computed(() => signatureLengths(this.signature.text(), this.gridSettings()));

  /** 正在編輯的部分；沒有落款時一定是正文 */
  readonly part = computed<WritingPart>(() => (this.hasSignature() ? this.characterService.part() : 'body'));
  private readonly current = computed(() => (this.part() === 'signature' ? this.signature : this.body));

  readonly query = computed(() => this.current().text());
  readonly data = computed(() => this.current().data);
  readonly characters = computed(() => this.data().value());
  readonly selections = computed(() => this.current().selections());
  readonly bodySelections = this.body.selections;
  readonly signatureSelections = this.signature.selections;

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

  /** 每一列在紙上的位置，例如「第 1 格」「上聯 第 1 字」「落款 第 1 字」 */
  readonly positions = computed(() => {
    const layout = this.layout();
    const cells = this.part() === 'signature' ? placeSignature(layout, this.signatureLengths()) : layout.cells;
    return cells.map((cell) => cell?.label ?? null);
  });

  readonly selectedCount = computed(() => this.selections().filter(Boolean).length);

  constructor() {
    // 從詩詞、春聯或雅稱帶來新的文字時，切到換了字的那一部分
    effect(() => {
      const texts = { body: this.body.text(), signature: this.signature.text() };
      const shown = this.characterService.shownTexts;
      if (texts.body !== shown.body) this.characterService.part.set('body');
      else if (texts.signature !== shown.signature) this.characterService.part.set('signature');
      this.characterService.shownTexts = texts;
    });
  }

  /** 一部分的文字、查詢結果與選到的字形；第 N 列固定對應紙上的第 N 個位置 */
  private writing(param: string, saved: WritableSignal<(FontSelection | null)[]>) {
    const text = computed(() => this.params()?.get(param) ?? '');
    const data = this.characterService.search(text);
    /** 改變文字後，只有同位置且同一個字的選擇仍然有效 */
    const selections = computed(() =>
      data.value().map(({ character }, index) => (saved()[index]?.character === character ? saved()[index] : null)),
    );
    const select = (index: number, font: FontSelection) => saved.set(selections().map((s, i) => (i === index ? font : s)));
    return { text, data, selections, select };
  }

  adjustGrid(settings: GridSettings): void {
    if (hasSignature(settings) && !this.hasSignature()) this.editPart('signature'); // 剛開啟落款，接著輸入文字
    this.characterService.adjustedGrid.set(settings);
  }

  editPart(part: WritingPart): void {
    this.characterService.part.set(part);
  }

  onFontSelected({ index, font }: { index: number; font: FontSelection }): void {
    this.current().select(index, font);
  }
}
