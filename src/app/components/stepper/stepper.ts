import { Component, input, model } from '@angular/core';

/** 加減數字，也可直接輸入 */
@Component({
  selector: 'app-stepper',
  template: `
    <div class="input-group" role="group" [attr.aria-label]="label()">
      <button type="button" class="btn-icon" [disabled]="value() <= min()" [attr.aria-label]="'減少' + label()"
              (click)="set(value() - 1)">−</button>
      <input #field type="number" inputmode="numeric" [attr.aria-label]="label()" [min]="min()" [max]="max()" [value]="value()"
             (change)="set(field.valueAsNumber); field.value = '' + value()">
      <button type="button" class="btn-icon" [disabled]="value() >= max()" [attr.aria-label]="'增加' + label()"
              (click)="set(value() + 1)">+</button>
    </div>
  `,
})
export class Stepper {
  readonly label = input.required<string>();
  readonly min = input.required<number>();
  readonly max = input.required<number>();
  readonly value = model.required<number>();

  protected set(value: number): void {
    if (!Number.isFinite(value)) return;
    this.value.set(Math.max(this.min(), Math.min(this.max(), Math.round(value))));
  }
}
