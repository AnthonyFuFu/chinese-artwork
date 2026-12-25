import { Component, DestroyRef, ElementRef, afterRenderEffect, inject, signal, viewChild } from '@angular/core';
import { MessageItem } from '../../common/models/item';

const REPLY_DELAY = 1000;

/** 客服對話視窗；目前沒有後端，回覆為示範內容 */
@Component({
  selector: 'app-chat',
  templateUrl: './chat.html',
  styleUrl: './chat.css',
  host: { '(window:resize)': 'resetPosition()' },
})
export class ChatRoom {
  private readonly box = viewChild<ElementRef<HTMLElement>>('box');
  private readonly list = viewChild<ElementRef<HTMLElement>>('list');

  readonly agentName = '小助手';
  readonly isOpen = signal(false);
  readonly messages = signal<MessageItem[]>([{ text: '您好！有什麼我可以幫助您的嗎？', isUser: false }]);

  /** 拖曳後離開預設位置的距離 */
  readonly offset = signal({ x: 0, y: 0 });
  private grab: { x: number; y: number } | null = null;
  private readonly replyTimers = new Set<ReturnType<typeof setTimeout>>();

  constructor() {
    // 有新訊息或重新開啟時捲到最下面
    afterRenderEffect(() => {
      this.messages();
      const list = this.list()?.nativeElement;
      if (list) list.scrollTop = list.scrollHeight;
    });
    inject(DestroyRef).onDestroy(() => this.replyTimers.forEach(clearTimeout));
  }

  open(): void {
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
    this.resetPosition();
  }

  send(event: Event, input: HTMLInputElement): void {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    input.value = '';
    this.append({ text, isUser: true });
    const timer = setTimeout(() => {
      this.replyTimers.delete(timer);
      this.append({ text: `您剛才說: "${text}"，我會盡快回覆您。`, isUser: false });
    }, REPLY_DELAY);
    this.replyTimers.add(timer);
  }

  startDrag(event: PointerEvent): void {
    if (event.button !== 0) return;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.grab = { x: event.clientX - this.offset().x, y: event.clientY - this.offset().y };
  }

  drag(event: PointerEvent): void {
    const box = this.box()?.nativeElement.getBoundingClientRect();
    if (!this.grab || !box) return;

    // 視窗四邊為界，對話框不會被拖到看不見的地方
    const { x, y } = this.offset();
    const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));
    this.offset.set({
      x: clamp(event.clientX - this.grab.x, x - box.left, x + window.innerWidth - box.right),
      y: clamp(event.clientY - this.grab.y, y - box.top, y + window.innerHeight - box.bottom),
    });
  }

  endDrag(): void {
    this.grab = null;
  }

  resetPosition(): void {
    this.offset.set({ x: 0, y: 0 });
  }

  private append(message: MessageItem): void {
    this.messages.update((messages) => [...messages, message]);
  }
}
