import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { ChatMessageItem, ChatRoomItem } from '../common/models/item';
import { AccountService } from './account.service';

/** 多久看一次有沒有新的對話 */
const ROOMS_INTERVAL = 20_000;

type RoomResponse = Omit<ChatRoomItem, 'avatarUrl'> & { avatarUrl: string | null };

/** 會員與駐站藝術家的對話；登入後定時更新對話清單與未讀數 */
@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly account = inject(AccountService);

  private readonly _rooms = signal<ChatRoomItem[] | null>(null);
  /** 自己的對話，最近的在前；還沒載入時為 null */
  readonly rooms = this._rooms.asReadonly();
  readonly unread = computed(() => (this._rooms() ?? []).reduce((sum, room) => sum + room.unread, 0));

  private readonly accountId = computed(() => {
    const member = this.account.member();
    return member ? `${member.kind}:${member.account}` : null;
  });

  constructor() {
    effect((onCleanup) => {
      this._rooms.set(null); // 換了帳號，不能留著前一個人的對話
      if (!this.accountId()) return;
      const refresh = () => {
        if (!document.hidden) this.refresh().catch(() => {}); // 連不上時下次再試
      };
      refresh();
      const timer = setInterval(refresh, ROOMS_INTERVAL);
      document.addEventListener('visibilitychange', refresh);
      onCleanup(() => {
        clearInterval(timer);
        document.removeEventListener('visibilitychange', refresh);
      });
    });
  }

  async refresh(): Promise<void> {
    const id = this.accountId();
    const rooms = await this.account.request<RoomResponse[]>('GET', 'api/chat/rooms');
    if (this.accountId() !== id) return;
    this._rooms.set(rooms.map((room) => ({ ...room, avatarUrl: this.account.fullUrl(room.avatarUrl) })));
  }

  /** 取得訊息，同時標示為已讀；after 為已經有的最後一則 */
  async messages(room: number, range: { after?: number; before?: number } = {}): Promise<ChatMessageItem[]> {
    const query = Object.entries(range).map(([key, value]) => `?${key}=${value}`).join('');
    const messages = await this.account.request<ChatMessageItem[]>('GET', `api/chat/rooms/${room}/messages${query}`);
    this._rooms.update((rooms) => rooms?.map((item) => (item.id === room ? { ...item, unread: 0 } : item)) ?? null);
    return messages;
  }

  reply(room: number, text: string): Promise<{ roomId: number; message: ChatMessageItem }> {
    return this.account.request('POST', `api/chat/rooms/${room}/messages`, { text });
  }

  /** 傳訊息給駐站藝術家；第一次會建立對話 */
  contact(artist: number, text: string, artworkId?: number): Promise<{ roomId: number; message: ChatMessageItem }> {
    return this.account.request('POST', `api/chat/artists/${artist}/messages`, { text, artworkId });
  }
}
