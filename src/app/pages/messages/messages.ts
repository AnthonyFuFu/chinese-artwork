import { HttpErrorResponse } from '@angular/common/http';
import { Component, ElementRef, computed, effect, inject, input, linkedSignal, signal, untracked, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ChatMessageItem } from '../../common/models/item';
import { Avatar } from '../../components/avatar/avatar';
import { AccountService, reasonOf } from '../../services/account.service';
import { ChatService } from '../../services/chat.service';
import { ContentService } from '../../services/content.service';

/** 開著對話時，多久看一次有沒有新訊息 */
const POLL_INTERVAL = 4000;
/** 後端一次最多回傳的訊息數 */
const PAGE_SIZE = 100;
export const MAX_TEXT = 1000;

/** 今天的訊息只顯示時間，其他加上日期 */
export function formatTime(time: number, now = new Date()): string {
  const date = new Date(time);
  const clock = `${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
  if (date.toDateString() === now.toDateString()) return clock;
  const day = `${date.getMonth() + 1}/${date.getDate()}`;
  return date.getFullYear() === now.getFullYear() ? `${day} ${clock}` : `${date.getFullYear()}/${day} ${clock}`;
}

/** 會員與駐站藝術家的對話。?room= 開啟既有的對話；?artist= 聯絡藝術家，加上 ?work= 詢問作品 */
@Component({
  selector: 'app-messages',
  imports: [RouterLink, MatIconModule, Avatar],
  templateUrl: './messages.html',
  styleUrl: './messages.css',
})
export class Messages {
  private readonly account = inject(AccountService);
  private readonly chat = inject(ChatService);
  private readonly residents = inject(ContentService).residents;
  protected readonly router = inject(Router);

  readonly room = input<string>();
  readonly artist = input<string>();
  readonly work = input<string>();

  readonly member = this.account.member;
  readonly restoring = this.account.restoring;
  readonly rooms = this.chat.rooms;
  readonly maxText = MAX_TEXT;
  protected readonly formatTime = formatTime;

  /** 從藝術家頁過來，要聯絡的人；藝術家帳號不能開始對話 */
  readonly target = computed(() =>
    this.member()?.kind === 'member' ? this.residents.value().find((artist) => String(artist.id) === this.artist()) : undefined,
  );

  /** 正在看的對話；和這位藝術家還沒有對話時為 null */
  readonly roomId = computed(() => {
    if (this.room()) return Number(this.room());
    if (!this.artist() || this.member()?.kind !== 'member') return null;
    return this.rooms()?.find((room) => String(room.artistId) === this.artist())?.id ?? null;
  });
  readonly isOpen = computed(() => this.roomId() !== null || !!this.artist());

  /** 對方；網址有誤或還在載入時沒有 */
  readonly other = computed(() => {
    const room = this.rooms()?.find((room) => room.id === this.roomId());
    if (room) return { name: room.name, avatarUrl: room.avatarUrl };
    const target = this.target();
    return target && { name: target.name, avatarUrl: target.imageUrl ?? '' };
  });

  /** 這次要詢問的作品；送出後或按下移除就不再附上 */
  readonly askedWork = linkedSignal(() => this.target()?.works.find((work) => String(work.id) === this.work()) ?? null);
  readonly draft = linkedSignal<{ key: string; title?: string }, string>({
    source: () => ({ key: this.roomId() !== null ? `r${this.roomId()}` : `a${this.artist()}`, title: this.askedWork()?.title }),
    computation: ({ key, title }, previous) => {
      if (title && !previous?.value) return `您好，我想購買〈${title}〉，請問作品還在嗎？`;
      // 對話清單較晚載入時，key 會從藝術家換成對話，已經打的字要留著
      return previous && (previous.source.key === key || this.artist()) ? previous.value : '';
    },
  });

  readonly messages = signal<ChatMessageItem[] | null>(null);
  readonly hasEarlier = signal(false);
  readonly failure = signal('');
  readonly sendError = signal('');
  readonly isSending = signal(false);

  private readonly list = viewChild<ElementRef<HTMLElement>>('list');

  constructor() {
    // 開啟對話時載入，之後定時看有沒有新訊息
    effect((onCleanup) => {
      const id = this.roomId();
      const isSignedIn = !!this.member();
      untracked(() => {
        this.messages.set(null);
        this.hasEarlier.set(false);
        this.failure.set('');
        this.sendError.set('');
      });
      if (id === null || !isSignedIn) return;
      untracked(() => this.load(id)); // 載入時會讀 messages，不能讓它的變化又觸發這裡
      const timer = setInterval(() => {
        if (!document.hidden) this.load(id);
      }, POLL_INTERVAL);
      onCleanup(() => clearInterval(timer));
    });
  }

  retry(): void {
    if (this.roomId() !== null) this.load(this.roomId()!);
  }

  private async load(id: number): Promise<void> {
    const loaded = this.messages();
    try {
      const messages = await this.chat.messages(id, loaded?.length ? { after: loaded[loaded.length - 1].id } : {});
      if (this.roomId() !== id) return; // 等待期間換了對話
      this.failure.set('');
      if (!loaded) this.hasEarlier.set(messages.length === PAGE_SIZE);
      if (messages.length > 0 || !loaded) this.append(messages);
    } catch (error) {
      if (this.roomId() !== id || this.messages()) return; // 已經有內容時，下次再試就好
      this.failure.set(error instanceof HttpErrorResponse && error.status === 404 ? '找不到這個對話' : reasonOf(error));
    }
  }

  async loadEarlier(): Promise<void> {
    const id = this.roomId();
    const loaded = this.messages();
    if (id === null || !loaded?.length) return;
    this.hasEarlier.set(false);
    try {
      const earlier = await this.chat.messages(id, { before: loaded[0].id });
      if (this.roomId() !== id) return;
      const list = this.list()?.nativeElement;
      const fromBottom = list ? list.scrollHeight - list.scrollTop : 0;
      this.messages.update((messages) => [...earlier, ...(messages ?? [])]);
      this.hasEarlier.set(earlier.length === PAGE_SIZE);
      // 原本看到的那一則留在同樣的位置
      setTimeout(() => list && (list.scrollTop = list.scrollHeight - fromBottom));
    } catch {
      this.hasEarlier.set(true);
    }
  }

  /** 定時更新和送出可能拿到同一則，以編號去除重複 */
  private append(added: ChatMessageItem[]): void {
    this.messages.update((messages) => {
      const known = new Set(messages?.map((message) => message.id));
      return [...(messages ?? []), ...added.filter((message) => !known.has(message.id))].sort((a, b) => a.id - b.id);
    });
    setTimeout(() => {
      const list = this.list()?.nativeElement;
      if (list) list.scrollTop = list.scrollHeight;
    });
  }

  /** Enter 送出，Shift + Enter 換行；注音等輸入法選字時的 Enter 不算 */
  onEnter(event: Event): void {
    const { shiftKey, isComposing } = event as KeyboardEvent;
    if (shiftKey || isComposing) return;
    event.preventDefault();
    this.send();
  }

  async send(event?: Event): Promise<void> {
    event?.preventDefault();
    const text = this.draft().trim();
    if (!text || this.isSending()) return;
    const id = this.roomId();
    this.isSending.set(true);
    this.sendError.set('');
    try {
      const work = this.askedWork();
      const { roomId, message } =
        id !== null && !work ? await this.chat.reply(id, text) : await this.chat.contact(Number(this.artist()), text, work?.id);
      if (this.roomId() !== id) return;
      this.askedWork.set(null);
      this.draft.set('');
      if (id === roomId) this.append([message]);
      await this.chat.refresh().catch(() => {});
      if (this.room() !== String(roomId)) await this.router.navigate(['/messages'], { queryParams: { room: roomId }, replaceUrl: true });
    } catch (error) {
      this.sendError.set(reasonOf(error));
    } finally {
      this.isSending.set(false);
    }
  }
}
