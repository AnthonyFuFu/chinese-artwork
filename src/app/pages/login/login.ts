import { Component, effect, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AccountService, reasonOf } from '../../services/account.service';

/** 登入：會員與藝術家用同一個表單 */
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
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

  constructor() {
    // 剛登入，或本來就登入著
    effect(() => {
      if (this.account.member()) this.router.navigateByUrl(this.destination(), { replaceUrl: true });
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
      this.message.set(reasonOf(error));
    } finally {
      this.isBusy.set(false);
    }
  }

  private destination(): string {
    const back = this.back();
    return back && /^\/(?![/\\])/.test(back) && !back.startsWith('/login') ? back : '/profile';
  }
}
