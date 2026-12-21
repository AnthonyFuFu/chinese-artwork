import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { map } from 'rxjs';
import { RADICALS_PER_STROKE, RADICAL_ROWS } from '../../common/data/radicals';
import { RadicalItem } from '../../common/models/item';
import { splitHan } from '../../services/character.service';

const NUMERALS = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五', '十六', '十七'];

/** 依筆畫分組的部首；RADICAL_ROWS 本身已按康熙部首（即筆畫）順序排列 */
const STROKE_GROUPS = RADICALS_PER_STROKE.map((size, index) => {
  const start = RADICALS_PER_STROKE.slice(0, index).reduce((sum, n) => sum + n, 0);
  const radicals = RADICAL_ROWS.slice(start, start + size).map(([radical, variants, data]): RadicalItem => {
    const groups = data
      .split(' ')
      .filter(Boolean)
      .map((group) => ({ strokes: parseInt(group, 10), characters: splitHan(group) }));
    return {
      radical,
      variants,
      strokes: index + 1,
      groups,
      count: groups.reduce((sum, { characters }) => sum + characters.length, 0),
    };
  });
  return { strokes: index + 1, label: `${NUMERALS[index]}畫`, radicals };
});

const RADICALS = STROKE_GROUPS.flatMap(({ radicals }) => radicals);

@Component({
  selector: 'app-radical',
  imports: [RouterLink, MatIconModule],
  templateUrl: './radical.html',
  styleUrl: './radical.css',
})
export class Radical {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly detail = viewChild.required<ElementRef<HTMLElement>>('detail');

  readonly strokeGroups = STROKE_GROUPS;

  /** 篩選的筆畫數，null 為全部 */
  readonly strokes = signal<number | null>(null);
  readonly visibleGroups = computed(() =>
    STROKE_GROUPS.filter((group) => this.strokes() === null || group.strokes === this.strokes()),
  );

  readonly selected = signal<RadicalItem>(RADICALS.find(({ radical }) => radical === '水')!);

  /** 反查：輸入一個字，找出它的部首 */
  readonly lookup = signal('');
  readonly lookupMissed = signal(false);

  /** 要寫的字，與字典頁共用網址 ?q= */
  readonly picked = toSignal(this.route.queryParamMap.pipe(map((params) => splitHan(params.get('q') ?? ''))), {
    initialValue: [],
  });
  readonly pickedText = computed(() => this.picked().join(''));

  select(radical: RadicalItem): void {
    this.selected.set(radical);
    // 窄螢幕時字表排在部首表上方，捲過去才看得到結果
    if (window.matchMedia('(max-width: 1000px)').matches) {
      this.detail().nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  onLookup(event: Event): void {
    const input = event as InputEvent;
    const text = (event.target as HTMLInputElement).value;
    this.lookup.set(text);
    if (input.isComposing) return; // 輸入法選字中，等 compositionend 再查

    const character = splitHan(text).at(-1);
    const found =
      character &&
      RADICALS.find(
        ({ radical, variants, groups }) =>
          radical === character ||
          variants.includes(character) ||
          groups.some(({ characters }) => characters.includes(character)),
      );
    this.lookupMissed.set(!!character && !found);
    if (found) {
      this.strokes.set(null);
      this.select(found);
    }
  }

  add(character: string): void {
    this.setPicked([...this.picked(), character]);
  }

  remove(index: number): void {
    this.setPicked(this.picked().filter((_, i) => i !== index));
  }

  clear(): void {
    this.setPicked([]);
  }

  private setPicked(characters: string[]): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q: characters.join('') || null },
      replaceUrl: true,
    });
  }
}
