import { isPlatformBrowser } from '@angular/common';
import { Component, PLATFORM_ID, effect, inject, input, signal, untracked } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Segmented } from '../../components/segmented/segmented';
import { GoogleButton } from '../../components/google-button/google-button';
import { VerifyCode } from '../../components/verify-code/verify-code';
import { AccountService, PendingAccount, reasonOf } from '../../services/account.service';
import { returnUrl } from '../login/login';

/** yyyy-MM-dd；不能是未來，也不會超過 120 歲 */
function pastDate({ value }: AbstractControl<string>): ValidationErrors | null {
  const today = new Date();
  const oldest = new Date(today.getFullYear() - 120, today.getMonth(), today.getDate());
  const date = new Date(`${value}T00:00:00`);
  return date <= today && date >= oldest ? null : { pastDate: true };
}

export function samePassword(form: AbstractControl<{ password: string; again: string }>): ValidationErrors | null {
  return form.value.password === form.value.again ? null : { again: true };
}

/** 註冊會員：信箱（驗證後開通）或 Google。從 Google 回來時也是這一頁，網址帶著 ticket。 */
@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, Segmented, GoogleButton, VerifyCode],
  templateUrl: './register.html',
  styleUrls: ['../login/login.css', './register.css'],
})
export class Register {
  private readonly service = inject(AccountService);
  private readonly router = inject(Router);
  private readonly inBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** 註冊後回到的站內網址（?back=） */
  readonly back = input<string>();
  /** Google 回來時的 ticket 與失敗原因 */
  readonly google = input<string>();
  readonly google_error = input<string>();

  readonly options = this.service.loadOptions();
  readonly form = inject(NonNullableFormBuilder).group(
    {
      account: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9_.]{4,30}$/)]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(100)]],
      again: [''],
      name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(45)]],
      gender: ['', Validators.required],
      birthday: ['', [Validators.required, pastDate]],
      phone: ['', [Validators.required, Validators.pattern(/^\s*\+?[0-9][0-9() -]{6,17}[0-9]\s*$/)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(50)]],
      address: ['', Validators.maxLength(100)],
    },
    { validators: samePassword },
  );
  readonly genders: { value: string; label: string }[] = [{ value: 'm', label: '男' }, { value: 'f', label: '女' }];

  /** 按過註冊後才顯示欄位錯誤，剛打開時不會滿江紅 */
  readonly showsErrors = signal(false);
  readonly message = signal('');
  readonly isBusy = signal(false);
  /** 正在向後端確認 Google 帳號 */
  readonly isChecking = signal(false);
  /** 信箱由 Google 確認過，填完就開通 */
  readonly ticket = signal<string | null>(null);
  /** 等著輸入驗證碼 */
  readonly pending = signal<PendingAccount | null>(null);

  constructor() {
    effect(() => {
      if (this.service.member()) this.router.navigateByUrl(returnUrl(this.back() ?? this.service.googleBack()), { replaceUrl: true });
    });
    effect(() => {
      const ticket = this.google();
      const failure = this.google_error();
      if (!this.inBrowser || (!ticket && !failure)) return;
      untracked(() => {
        // 網址裡的 ticket 用過就拿掉
        this.router.navigate([], { queryParams: { google: null, google_error: null, back: this.service.googleBack() }, queryParamsHandling: 'merge', replaceUrl: true });
        if (ticket) this.checkGoogle(ticket);
        else this.message.set(failure === 'cancelled' ? '已經取消 Google 登入' : 'Google 登入失敗，請再試一次');
      });
    });
  }

  error(name: keyof typeof this.form.controls, text: string): string {
    const isWrong = this.form.controls[name].invalid || (name === 'again' && this.form.hasError('again'));
    return this.showsErrors() && isWrong ? text : '';
  }

  async submit(): Promise<void> {
    if (this.isBusy()) return;
    this.showsErrors.set(this.form.invalid);
    this.message.set(this.form.invalid ? '還有欄位沒填好，請看上面的說明' : '');
    if (this.form.invalid) return;

    const { again: _, ...form } = this.form.getRawValue();
    form.phone = form.phone.trim();
    const ticket = this.ticket();
    this.isBusy.set(true);
    try {
      if (ticket) await this.service.registerWithGoogle(ticket, form);
      else this.pending.set({ account: form.account, password: form.password, email: await this.service.register(form) });
    } catch (error) {
      this.message.set(reasonOf(error));
    } finally {
      this.isBusy.set(false);
    }
  }

  /** 改用信箱註冊 */
  leaveGoogle(): void {
    this.ticket.set(null);
    this.form.controls.email.reset();
    this.message.set('');
  }

  private async checkGoogle(ticket: string): Promise<void> {
    this.isChecking.set(true);
    this.message.set('');
    try {
      const user = await this.service.signInWithGoogle(ticket);
      if (!user) return;
      this.ticket.set(ticket);
      this.form.patchValue({ email: user.email, name: user.name ?? '' });
    } catch (error) {
      this.message.set(reasonOf(error));
    } finally {
      this.isChecking.set(false);
    }
  }
}
