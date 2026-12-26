import { Component, inject, input, output, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AccountService, PendingAccount, reasonOf } from '../../services/account.service';

/** 輸入信箱收到的驗證碼；成功後帳號開通並登入 */
@Component({
  selector: 'app-verify-code',
  imports: [ReactiveFormsModule],
  templateUrl: './verify-code.html',
  styleUrls: ['../../pages/login/login.css', './verify-code.css'],
})
export class VerifyCode {
  private readonly service = inject(AccountService);

  readonly account = input.required<PendingAccount>();
  readonly cancelled = output<void>();

  readonly form = inject(NonNullableFormBuilder).group({
    code: ['', [Validators.required, Validators.pattern(/^\s*\d{6}\s*$/)]],
  });
  readonly isBusy = signal(false);
  readonly message = signal<{ text: string; isError: boolean } | null>(null);

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.message.set({ text: '請輸入信裡的六位數字', isError: true });
      return;
    }
    await this.run(() => this.service.verify(this.account(), this.form.getRawValue().code.trim()));
  }

  resend(): Promise<void> {
    return this.run(() => this.service.resendCode(this.account()), '已經重新寄出，請看最新的一封');
  }

  private async run(work: () => Promise<void>, done = ''): Promise<void> {
    if (this.isBusy()) return;
    this.isBusy.set(true);
    this.message.set(null);
    try {
      await work();
      if (done) this.message.set({ text: done, isError: false });
    } catch (error) {
      this.message.set({ text: reasonOf(error), isError: true });
    } finally {
      this.isBusy.set(false);
    }
  }
}
