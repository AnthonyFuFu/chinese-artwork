import { Component, effect, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AccountService, reasonOf } from '../../services/account.service';

/** 寄給管理員的意見回報；不用登入。和藝術家聯絡請用訊息 */
@Component({
  selector: 'app-feedback',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './feedback.html',
  styleUrls: ['../login/login.css', './feedback.css'],
})
export class Feedback {
  private readonly account = inject(AccountService);

  readonly types = [
    { value: 'problem', label: '功能壞了或內容有誤' },
    { value: 'suggestion', label: '建議' },
    { value: 'account', label: '帳號問題' },
    { value: 'other', label: '其他' },
  ];

  readonly form = inject(NonNullableFormBuilder).group({
    type: ['problem'],
    content: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(2000)]],
    email: ['', [Validators.email, Validators.maxLength(100)]],
  });
  readonly message = signal('');
  readonly isBusy = signal(false);
  readonly isSent = signal(false);

  constructor() {
    // 登入時先帶入信箱，可以清掉
    effect(() => {
      const email = this.account.member()?.email;
      if (email && this.form.controls.email.pristine) this.form.controls.email.setValue(email);
    });
  }

  async send(): Promise<void> {
    if (this.isBusy()) return;
    const { content, email } = this.form.controls;
    if (content.invalid || email.invalid) {
      this.message.set(content.invalid ? '請寫下內容' : '請輸入有效的電子郵件，或留空');
      return;
    }
    this.isBusy.set(true);
    this.message.set('');
    try {
      await this.account.request('POST', 'api/feedback', { ...this.form.getRawValue(), source: 'web' });
      this.form.controls.content.reset();
      this.isSent.set(true);
    } catch (error) {
      this.message.set(reasonOf(error));
    } finally {
      this.isBusy.set(false);
    }
  }
}
