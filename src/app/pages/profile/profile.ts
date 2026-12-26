import { Component, effect, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SEALS } from '../../common/constant';
import { SealKind } from '../../common/models/item';
import { Avatar } from '../../components/avatar/avatar';
import { AccountService, reasonOf } from '../../services/account.service';

const AVATAR_SIZE = 512;
const SEAL_SIZE = 600;

/** 置中裁成正方形並縮小，上傳比較快 */
function toAvatar(file: File): Promise<Blob> {
  return redraw(file, 'image/jpeg', (image) => {
    const side = Math.min(image.width, image.height);
    return { width: AVATAR_SIZE, height: AVATAR_SIZE, crop: [(image.width - side) / 2, (image.height - side) / 2, side, side] };
  });
}

/** 保留比例與透明背景，太大才縮小 */
function toSeal(file: File): Promise<Blob> {
  return redraw(file, 'image/png', ({ width, height }) => {
    const scale = Math.min(1, SEAL_SIZE / Math.max(width, height));
    return { width: Math.round(width * scale), height: Math.round(height * scale), crop: [0, 0, width, height] };
  });
}

type Plan = { width: number; height: number; crop: [number, number, number, number] };

async function redraw(file: File, type: string, plan: (image: ImageBitmap) => Plan): Promise<Blob> {
  const image = await createImageBitmap(file);
  const { width, height, crop } = plan(image);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d')!;
  if (type === 'image/jpeg') {
    context.fillStyle = '#fff'; // 透明圖片轉成 JPEG 時的底色
    context.fillRect(0, 0, width, height);
  }
  context.drawImage(image, ...crop, 0, 0, width, height);
  image.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('無法轉換圖片'))), type, 0.88),
  );
}

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule, RouterLink, MatIconModule, Avatar],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile {
  private readonly account = inject(AccountService);

  readonly member = this.account.member;
  readonly restoring = this.account.restoring;
  readonly seals = SEALS;

  readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(45)]],
    email: ['', [Validators.required, Validators.email]],
  });

  readonly message = signal<{ text: string; isError: boolean } | null>(null);
  readonly imageMessage = signal('');
  /** 正在上傳或移除的圖片 */
  readonly busySlot = signal<SealKind | 'avatar' | null>(null);
  readonly isSaving = signal(false);

  constructor() {
    // 登入完成或存檔後，表單換成後端的資料；正在編輯時換圖片不影響還沒存的文字
    effect(() => {
      if (this.member() && !this.form.dirty) this.reset();
    });
  }

  async onImageSelected(slot: SealKind | 'avatar', event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = ''; // 允許再次選擇同一個檔案
    if (!file) return;
    let image: Blob;
    try {
      image = await (slot === 'avatar' ? toAvatar(file) : toSeal(file));
    } catch {
      this.imageMessage.set('無法讀取這張圖片，請改用 JPG 或 PNG。');
      return;
    }
    await this.changeImage(slot, () => this.account.uploadImage(slot, image));
  }

  removeImage(slot: SealKind | 'avatar'): Promise<void> {
    return this.changeImage(slot, () => this.account.removeImage(slot));
  }

  async save(): Promise<void> {
    this.form.markAllAsTouched();
    this.message.set(null);
    if (this.form.invalid || this.isSaving()) return;
    const { name, email } = this.form.getRawValue();
    this.isSaving.set(true);
    try {
      await this.account.saveProfile(name.trim(), email);
      this.reset();
      this.message.set({ text: '已儲存', isError: false });
    } catch (error) {
      this.message.set({ text: reasonOf(error), isError: true });
    } finally {
      this.isSaving.set(false);
    }
  }

  cancel(): void {
    this.reset();
    this.message.set(null);
  }

  private reset(): void {
    const { name, email } = this.member() ?? { name: '', email: '' };
    this.form.reset({ name, email });
  }

  private async changeImage(slot: SealKind | 'avatar', change: () => Promise<void>): Promise<void> {
    this.busySlot.set(slot);
    this.imageMessage.set('');
    try {
      await change();
    } catch (error) {
      this.imageMessage.set(reasonOf(error));
    } finally {
      this.busySlot.set(null);
    }
  }
}
