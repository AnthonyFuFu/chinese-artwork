import { Component, effect, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AccountService, reasonOf } from '../../services/account.service';
import { returnUrl } from '../login/login';
import { samePassword } from '../register/register';

/** 會員忘記密碼：寄驗證碼到信箱，再設定新密碼並登入 */
@Component({
  selector: 'app-forgot-password',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.html',
  styleUrls: ['../login/login.css', '../../components/verify-code/verify-code.css', './forgot-password.css'],
})
export class ForgotPassword {
  private readonly service = inject(AccountService);
  private readonly router = inject(Router);
  private readonly builder = inject(NonNullableFormBuilder);

  /** 登入後回到的站內網址（?back=） */
  readonly back = input<string>();

  readonly emailForm = this.builder.group({
    email: ['', [Validators.required, Validators.email]],
  });
  readonly resetForm = this.builder.group(
    {
      code: ['', [Validators.required, Validators.pattern(/^\s*\d{6}\s*$/)]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(100)]],
      again: [''],
    },
    { validators: samePassword },
  );

  /** 驗證碼寄到的信箱；還沒寄時為 null */
  readonly sentTo = signal<string | null>(null);
  /** 按過送出後才顯示欄位錯誤 */
  readonly showsErrors = signal(false);
  readonly message = signal<{ text: string; isError: boolean } | null>(null);
  readonly isBusy = signal(false);

  constructor() {
    effect(() => {
      if (this.service.member()) this.router.navigateByUrl(returnUrl(this.back()), { replaceUrl: true });
    });
  }

  error(name: keyof typeof this.resetForm.controls, text: string): string {
    const isWrong = this.resetForm.controls[name].invalid || (name === 'again' && this.resetForm.hasError('again'));
    return this.showsErrors() && isWrong ? text : '';
  }

  async send(): Promise<void> {
    if (this.emailForm.invalid) {
      this.message.set({ text: '請輸入有效的電子郵件', isError: true });
      return;
    }
    const email = this.emailForm.getRawValue().email.trim();
    await this.run(async () => {
      await this.service.forgotPassword(email);
      this.sentTo.set(email);
    });
  }

  resend(): Promise<void> {
    return this.run(() => this.service.forgotPassword(this.sentTo()!), '已經重新寄出，請看最新的一封');
  }

  async reset(): Promise<void> {
    this.showsErrors.set(this.resetForm.invalid);
    this.message.set(null);
    if (this.resetForm.invalid) return;
    const { code, password } = this.resetForm.getRawValue();
    await this.run(() => this.service.resetPassword(this.sentTo()!, code.trim(), password));
  }

  changeEmail(): void {
    this.sentTo.set(null);
    this.resetForm.reset();
    this.showsErrors.set(false);
    this.message.set(null);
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
