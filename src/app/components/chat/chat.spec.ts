import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChatRoom } from './chat';

describe('ChatRoom', () => {
  let fixture: ComponentFixture<ChatRoom>;
  let page: HTMLElement;

  const texts = () => [...page.querySelectorAll('.message-text')].map((item) => item.textContent?.trim());

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    fixture = TestBed.createComponent(ChatRoom);
    page = fixture.nativeElement;
    fixture.detectChanges();
    page.querySelector<HTMLButtonElement>('.btn-msg')!.click();
    fixture.detectChanges();
  });

  afterEach(() => vi.useRealTimers());

  it('開啟後看得到歡迎訊息', () => {
    expect(texts()).toEqual(['您好！有什麼我可以幫助您的嗎？']);
  });

  it('送出訊息後顯示在對話中，並收到回覆', () => {
    page.querySelector<HTMLInputElement>('.chat-input input')!.value = ' 你好 ';
    page.querySelector<HTMLButtonElement>('.chat-input button')!.click();
    fixture.detectChanges();
    expect(texts()).toHaveLength(2);
    expect(texts()[1]).toBe('你好');

    vi.runAllTimers();
    fixture.detectChanges();
    expect(texts()).toHaveLength(3);
    expect(texts()[2]).toContain('你好');
  });

  it('空白訊息不送出', () => {
    page.querySelector<HTMLButtonElement>('.chat-input button')!.click();
    fixture.detectChanges();
    expect(texts()).toHaveLength(1);
  });
});
