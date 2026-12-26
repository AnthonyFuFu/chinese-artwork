import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { ChatMessageItem, ChatRoomItem, MemberItem } from '../../common/models/item';
import { AccountService } from '../../services/account.service';
import { ChatService } from '../../services/chat.service';
import { provideFakeApi } from '../../../testing/fake-api';
import { Messages, formatTime } from './messages';

const message = (id: number, text: string, isMine = false): ChatMessageItem => ({ id, text, time: 0, isMine, artwork: null });

describe('Messages', () => {
  const member = signal<Partial<MemberItem> | null>(null);
  const rooms = signal<ChatRoomItem[] | null>([]);
  const chat = {
    rooms,
    unread: signal(0),
    refresh: vi.fn(async () => {}),
    messages: vi.fn(async () => [message(1, '您好')]),
    reply: vi.fn(async () => ({ roomId: 5, message: message(2, '在的', true) })),
    contact: vi.fn(async () => ({ roomId: 9, message: message(3, '您好', true) })),
  };

  const open = async (query: { room?: string; artist?: string; work?: string }, kind: 'member' | 'artist' | null = 'member') => {
    vi.clearAllMocks();
    member.set(kind && { kind, name: '王小明', account: 'a' });
    rooms.set([{ id: 5, artistId: 2, name: '陳硯', avatarUrl: '', lastText: '您好', lastTime: 0, unread: 1 }]);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]), provideFakeApi(),
        { provide: AccountService, useValue: { member, restoring: signal(false) } },
        { provide: ChatService, useValue: chat },
      ],
    });
    const go = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(Messages);
    for (const [key, value] of Object.entries(query)) fixture.componentRef.setInput(key, value);
    await fixture.whenStable();
    return { component: fixture.componentInstance, page: fixture.nativeElement as HTMLElement, fixture, go };
  };

  it('should ask guests to log in', async () => {
    const { page } = await open({ artist: '1' }, null);
    expect(page.querySelector('.guest a')?.textContent).toBe('登入');
    expect(page.querySelector('.composer')).toBeNull();
  });

  it('should start a conversation about a work and move to the new room', async () => {
    const { component, page, go } = await open({ artist: '1', work: '7' });
    expect(component.draft()).toContain('〈千里江山〉');
    expect(page.querySelector('.asking')?.textContent).toContain('千里江山');
    await component.send();
    expect(chat.contact).toHaveBeenCalledWith(1, expect.stringContaining('千里江山'), 7);
    expect(component.draft()).toBe('');
    expect(go).toHaveBeenCalledWith(['/messages'], { queryParams: { room: 9 }, replaceUrl: true });
  });

  it('should reuse the existing room with the same artist', async () => {
    const { component, page } = await open({ artist: '2' });
    expect(component.roomId()).toBe(5);
    expect(page.querySelector('.bubble')?.textContent).toContain('您好');
  });

  it('should reply without repeating a message that polling already fetched', async () => {
    const { component } = await open({ room: '5' }, 'artist');
    component.draft.set(' 在的 ');
    await component.send();
    expect(chat.reply).toHaveBeenCalledWith(5, '在的');
    component['append']([message(2, '在的', true)]);
    expect(component.messages()?.map(({ id }) => id)).toEqual([1, 2]);
  });

  it('should not let an artist account start a conversation', async () => {
    const { page } = await open({ artist: '1' }, 'artist');
    expect(page.textContent).toContain('請用會員帳號聯絡藝術家');
    expect(page.querySelector('.composer')).toBeNull();
  });

  it('should not send while an input method is choosing characters', async () => {
    const { component } = await open({ room: '5' });
    component.draft.set('你好');
    component.onEnter(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true }));
    component.onEnter(new KeyboardEvent('keydown', { key: 'Enter', shiftKey: true }));
    expect(chat.reply).not.toHaveBeenCalled();
    component.onEnter(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(chat.reply).toHaveBeenCalledOnce();
  });

  it('should show the date only when it is not today', () => {
    const now = new Date(2026, 11, 27, 9, 5);
    expect(formatTime(now.getTime(), now)).toBe('9:05');
    expect(formatTime(new Date(2026, 11, 26, 14, 0).getTime(), now)).toBe('12/26 14:00');
    expect(formatTime(new Date(2025, 0, 2, 14, 0).getTime(), now)).toBe('2025/1/2 14:00');
  });
});
