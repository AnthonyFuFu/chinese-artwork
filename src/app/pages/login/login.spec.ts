import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AccountService } from '../../services/account.service';
import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { MemberItem } from '../../common/models/item';
import { Login } from './login';

describe('Login', () => {
  const member = signal<MemberItem | null>(null);
  const login = vi.fn(async () => member.set({} as MemberItem));

  const loadOptions = () => ({ value: signal({ email: true, google: true }), loading: signal(false) });

  const open = async (back?: string) => {
    member.set(null);
    login.mockClear();
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: AccountService, useValue: { member, login, loadOptions } }] });
    const fixture = TestBed.createComponent(Login);
    fixture.componentRef.setInput('back', back);
    const go = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    await fixture.whenStable();
    return { fixture, component: fixture.componentInstance, go };
  };

  it('should not send an empty form', async () => {
    const { component } = await open();
    await component.submit();
    expect(login).not.toHaveBeenCalled();
    expect(component.message()).toBe('請輸入帳號與密碼');
  });

  it('should ask for the code when the email is not verified yet', async () => {
    const { fixture, component } = await open();
    login.mockRejectedValueOnce(new HttpErrorResponse({ status: 403, error: { needsVerification: true, email: 'a@example.com' } }));
    component.form.setValue({ account: 'tester', password: 'secret' });
    await component.submit();
    await fixture.whenStable();
    expect(component.pending()).toEqual({ account: 'tester', password: 'secret', email: 'a@example.com' });
    expect(fixture.nativeElement.querySelector('app-verify-code').textContent).toContain('a@example.com');
  });

  it.each([
    ['/dictionary/character?q=永', '/dictionary/character?q=永'],
    [undefined, '/profile'],
    ['https://evil.example', '/profile'],
    ['//evil.example', '/profile'],
    ['/register', '/profile'],
    ['/forgot-password?back=%2F', '/profile'],
  ])('should go back to %s after logging in', async (back, expected) => {
    const { fixture, component, go } = await open(back);
    component.form.setValue({ account: ' tester ', password: 'secret' });
    await component.submit();
    await fixture.whenStable();
    expect(login).toHaveBeenCalledWith('tester', 'secret');
    expect(go).toHaveBeenCalledWith(expected, { replaceUrl: true });
  });
});
