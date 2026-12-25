import { Component, input, model } from '@angular/core';

/** 分段按鈕：從少數幾個選項擇一 */
@Component({
  selector: 'app-segmented',
  template: `
    <div class="segmented" role="group" [attr.aria-label]="label()">
      @for (option of options(); track option.value) {
        <button type="button" class="segment" [class.active]="value() === option.value"
                [attr.aria-pressed]="value() === option.value" (click)="value.set(option.value)">{{ option.label }}</button>
      }
    </div>
  `,
})
export class Segmented<T> {
  readonly label = input.required<string>();
  readonly options = input.required<{ value: T; label: string }[]>();
  readonly value = model.required<T>();
}
