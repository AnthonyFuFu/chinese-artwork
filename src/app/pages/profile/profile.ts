import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { Avatar } from '../../components/avatar/avatar';
import { AccountService } from '../../services/account.service';

const AVATAR_SIZE = 256;

/** 置中裁成正方形並縮小，避免原圖塞滿瀏覽器儲存空間 */
async function toAvatarUrl(file: File): Promise<string> {
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = AVATAR_SIZE;
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#fff'; // 透明圖片轉成 JPEG 時的底色
  context.fillRect(0, 0, AVATAR_SIZE, AVATAR_SIZE);
  context.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
  image.close();
  return canvas.toDataURL('image/jpeg', 0.85);
}

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule, MatIconModule, Avatar],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile {
  private readonly account = inject(AccountService);

  readonly form = inject(NonNullableFormBuilder).group({
    displayName: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(20)]],
    fullName: ['', Validators.maxLength(40)],
    email: ['', [Validators.required, Validators.email]],
    avatarUrl: [''],
  });

  readonly message = signal<{ text: string; isError: boolean } | null>(null);

  constructor() {
    this.form.setValue(this.account.member());
  }

  async onAvatarSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = ''; // 允許再次選擇同一個檔案
    if (!file) return;
    try {
      this.setAvatar(await toAvatarUrl(file));
      this.message.set(null);
    } catch {
      this.message.set({ text: '無法讀取這張圖片，請改用 JPG 或 PNG。', isError: true });
    }
  }

  setAvatar(avatarUrl: string): void {
    this.form.controls.avatarUrl.setValue(avatarUrl);
    this.form.markAsDirty();
  }

  save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.message.set(null);
      return;
    }
    const value = this.form.getRawValue();
    const member = { ...value, displayName: value.displayName.trim(), fullName: value.fullName.trim() };
    try {
      this.account.saveMember(member);
      this.form.reset(member);
      this.message.set({ text: '已儲存', isError: false });
    } catch {
      this.message.set({ text: '儲存失敗，瀏覽器可能停用了儲存空間或已滿。', isError: true });
    }
  }

  cancel(): void {
    this.form.reset(this.account.member());
    this.message.set(null);
  }
}
