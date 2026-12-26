import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { MemberItem } from '../../common/models/item';
import { AccountService } from '../../services/account.service';
import { Register } from './register';

const FILLED = {
  account: 'tester', password: 'password1', again: 'password1', name: '王小明', gender: 'm',
  birthday: '1990-02-03', phone: '0912-345-678', email: 'a@example.com', address: '',
};

describe('Register', () => {
  const member = signal<MemberItem | null>(null);
  const service = {
    member,
    loadOptions: () => ({ value: signal({ email: true, google: true }), loading: signal(false) }),
    googleBack: () => '/dictionary/poetry',
    register: vi.fn(async () => 'a@example.com'),
    signInWithGoogle: vi.fn(async (): Promise<{ email: string; name: string } | null> => ({ email: 'g@example.com', name: '谷歌' })),
    registerWithGoogle: vi.fn(async () => member.set({} as MemberItem)),
  };

  const open = async (inputs: Record<string, string> = {}) => {
    member.set(null);
    vi.clearAllMocks();
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: AccountService, useValue: service }] });
    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const go = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(Register);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    await fixture.whenStable();
    return { fixture, component: fixture.componentInstance, go, page: fixture.nativeElement as HTMLElement };
  };

  it.each([
    ['account', 'a b'], ['password', 'short'], ['again', 'different'], ['name', ' '], ['gender', ''],
    ['birthday', ''], ['birthday', '2999-01-01'], ['phone', 'abc'], ['email', 'nope'],
  ])('should not accept %s = "%s"', async (field, value) => {
    const { component } = await open();
    component.form.setValue({ ...FILLED, [field]: value });
    await component.submit();
    expect(service.register).not.toHaveBeenCalled();
    expect(component.error(field as 'name', '不對')).toBe('不對');
  });

  it('should only leave the address optional, then ask for the code', async () => {
    const { fixture, component, page } = await open();
    component.form.setValue(FILLED);
    await component.submit();
    await fixture.whenStable();
    const { again: _, ...sent } = FILLED;
    expect(service.register).toHaveBeenCalledWith(sent);
    expect(page.querySelector('app-verify-code')!.textContent).toContain('a@example.com');
  });

  it('should fill in the name and email confirmed by Google, and lock the email', async () => {
    const { fixture, component, go, page } = await open({ google: 'ticket' });
    expect(service.signInWithGoogle).toHaveBeenCalledWith('ticket');
    expect(component.form.value).toMatchObject({ email: 'g@example.com', name: '谷歌' });
    expect(page.querySelector<HTMLInputElement>('#email')!.readOnly).toBe(true);
    component.form.patchValue({ ...FILLED, email: 'g@example.com' });
    await component.submit();
    await fixture.whenStable();
    expect(service.registerWithGoogle).toHaveBeenCalledWith('ticket', expect.objectContaining({ account: 'tester' }));
    expect(go).toHaveBeenCalledWith('/dictionary/poetry', { replaceUrl: true });
  });

  it('should say so when Google was cancelled', async () => {
    const { component } = await open({ google_error: 'cancelled' });
    expect(component.message()).toBe('已經取消 Google 登入');
    expect(service.signInWithGoogle).not.toHaveBeenCalled();
  });
});
