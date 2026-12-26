import { HttpErrorResponse } from '@angular/common/http';
import { Component, effect, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { GoogleButton } from '../../components/google-button/google-button';
import { VerifyCode } from '../../components/verify-code/verify-code';
import { AccountService, PendingAccount, reasonOf } from '../../services/account.service';

/** 登入或註冊後要回到的站內網址；不是站內網址時到個人資料頁 */
export function returnUrl(back?: string): string {
  return back && /^\/(?![/\\])/.test(back) && !/^\/(login|register|forgot-password)/.test(back) ? back : '/profile';
}

/** 登入：會員與藝術家用同一個表單 */
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, GoogleButton, VerifyCode],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly account = inject(AccountService);
  private readonly router = inject(Router);

  /** 登入後回到的站內網址（?back=） */
  readonly back = input<string>();

  readonly form = inject(NonNullableFormBuilder).group({
    account: ['', Validators.required],
    password: ['', Validators.required],
  });
  readonly message = signal('');
  readonly isBusy = signal(false);
  readonly options = this.account.loadOptions();
  /** 帳號密碼正確，但還沒驗證信箱 */
  readonly pending = signal<PendingAccount | null>(null);

  constructor() {
    // 剛登入，或本來就登入著
    effect(() => {
      if (this.account.member()) this.router.navigateByUrl(returnUrl(this.back()), { replaceUrl: true });
    });
  }

  async submit(): Promise<void> {
    if (this.isBusy()) return;
    if (this.form.invalid) {
      this.message.set('請輸入帳號與密碼');
      return;
    }
    this.isBusy.set(true);
    this.message.set('');
    const { account, password } = this.form.getRawValue();
    try {
      await this.account.login(account.trim(), password);
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.error?.needsVerification) {
        this.pending.set({ account: account.trim(), password, email: error.error.email });
      } else {
        this.message.set(reasonOf(error));
      }
    } finally {
      this.isBusy.set(false);
    }
  }
}
