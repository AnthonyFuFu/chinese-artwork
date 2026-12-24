import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { PoemItem } from '../../common/models/item';
import { LoadState } from '../../components/load-state/load-state';
import { PoetryService } from '../../services/poetry.service';

/** 網址沒有指定朝代時先顯示的朝代 */
const DEFAULT_DYNASTY = '唐';

@Component({
  selector: 'app-poetry',
  imports: [RouterLink, MatIconModule, LoadState],
  templateUrl: './poetry.html',
  styleUrl: './poetry.css',
})
export class Poetry {
  readonly data = inject(PoetryService).dynasties;
  readonly dynasties = this.data.value;

  private readonly params = toSignal(inject(ActivatedRoute).queryParamMap);

  /** 選到的朝代與作者，來自網址 ?dynasty=&author=；沒有指定或無法辨識時採預設 */
  readonly dynasty = computed(() => {
    const id = Number(this.params()?.get('dynasty'));
    const dynasties = this.dynasties();
    return dynasties.find((item) => item.id === id) ?? dynasties.find(({ name }) => name === DEFAULT_DYNASTY) ?? dynasties[0];
  });
  readonly author = computed(() => {
    const id = Number(this.params()?.get('author'));
    const authors = this.dynasty()?.authors ?? [];
    return authors.find((item) => item.id === id) ?? authors[0];
  });

  /** 作者的字與號 */
  readonly aliases = computed(() => {
    const { courtesyName, pseudonymName } = this.author() ?? {};
    return [courtesyName && `字${courtesyName}`, pseudonymName && `號${pseudonymName}`].filter(Boolean).join('，');
  });

  /** 帶到字典的文字；搜尋框只有一行，去掉換行 */
  protected textOf({ content }: PoemItem): string {
    return content.replace(/\s+/g, '');
  }
}
