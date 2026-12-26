import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ResidentArtistItem } from '../../common/models/item';
import { Avatar } from '../avatar/avatar';

/** 「字子墨，號山河居士」；都沒有時為空字串 */
export function styleNames({ courtesyName, pseudonymName }: Pick<ResidentArtistItem, 'courtesyName' | 'pseudonymName'>): string {
  return [courtesyName && `字${courtesyName}`, pseudonymName && `號${pseudonymName}`].filter(Boolean).join('，');
}

/** 駐站藝術家的名片，整張都能點開介紹頁 */
@Component({
  selector: 'app-resident-card',
  imports: [RouterLink, MatIconModule, Avatar],
  template: `
    <a class="card" routerLink="/artist/resident" [queryParams]="{ id: artist().id }">
      <app-avatar [member]="{ name: artist().name, avatarUrl: artist().imageUrl ?? '' }"></app-avatar>
      <span class="text">
        <b class="name">{{ artist().name }}</b>
        @if (names()) {
          <span class="names">{{ names() }}</span>
        }
        <span class="works">{{ summary() }}</span>
      </span>
      <mat-icon aria-hidden="true">chevron_right</mat-icon>
    </a>
  `,
  styles: `
    .card {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      align-items: center;
      gap: 1rem;
      height: 100%;
      padding: 1.1rem 1.25rem;
      border: 1px solid var(--hairline);
      border-radius: var(--radius-lg);
      background: var(--surface);
      box-shadow: var(--shadow-sm);
      color: var(--ink);
      text-decoration: none;
      --avatar-size: 68px;
    }
    .card:hover {
      border-color: rgba(var(--seal-rgb), 0.45);
    }
    .text {
      display: grid;
      gap: 0.15rem;
      overflow-wrap: anywhere;
    }
    .name {
      font-family: var(--font-brush);
      font-size: 1.3rem;
      letter-spacing: 0.06em;
    }
    .names,
    .works {
      color: var(--ink-2);
      font-size: var(--text-sm);
    }
    .works {
      color: var(--seal);
      font-weight: 600;
    }
    mat-icon {
      color: var(--ink-3);
    }
  `,
})
export class ResidentCard {
  readonly artist = input.required<ResidentArtistItem>();
  protected readonly names = computed(() => styleNames(this.artist()));
  protected readonly summary = computed(() => {
    const { works } = this.artist();
    const forSale = works.filter((work) => work.sale === 'available').length;
    if (works.length === 0) return '還沒有展示作品';
    return forSale ? `${works.length} 件作品，${forSale} 件販售中` : `${works.length} 件作品`;
  });
}
