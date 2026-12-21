import { Component, input } from '@angular/core';
import { MemberItem } from '../../common/models/item';

/** 圓形頭像；沒有圖片時顯示名字首字。大小由外層的 --avatar-size 決定 */
@Component({
  selector: 'app-avatar',
  template: `
    @if (member().avatarUrl) {
      <img [src]="member().avatarUrl" alt="" />
    } @else {
      <span aria-hidden="true">{{ member().displayName.charAt(0) }}</span>
    }
  `,
  styles: `
    :host {
      display: grid;
      flex-shrink: 0;
      place-items: center;
      width: var(--avatar-size, 36px);
      height: var(--avatar-size, 36px);
      overflow: hidden;
      border-radius: 50%;
      background: var(--surface);
      box-shadow: inset 0 0 0 1.5px rgba(var(--seal-rgb), 0.5);
      color: var(--seal);
      font-family: var(--font-brush);
      font-size: calc(var(--avatar-size, 36px) * 0.46);
      font-weight: 700;
      line-height: 1;
    }
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  `,
})
export class Avatar {
  readonly member = input.required<Pick<MemberItem, 'avatarUrl' | 'displayName'>>();
}
