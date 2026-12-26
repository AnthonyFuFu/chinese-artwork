import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { MemberItem } from '../../common/models/item';
import { AccountService } from '../../services/account.service';
import { ForgotPassword } from './forgot-password';

describe('ForgotPassword', () => {
  const member = signal<MemberItem | null>(null);
  const service = {
    member,
    forgotPassword: vi.fn(async () => {}),
    resetPassword: vi.fn(async () => member.set({} as MemberItem)),
  };

  const open = async () => {
    member.set(null);
    vi.clearAllMocks();
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: AccountService, useValue: service }] });
    const go = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(ForgotPassword);
    fixture.componentRef.setInput('back', '/dictionary/poetry');
    await fixture.whenStable();
    return { fixture, component: fixture.componentInstance, go };
  };

  it('should stay on the first step when the email is unknown', async () => {
    const { component } = await open();
    service.forgotPassword.mockRejectedValueOnce(new HttpErrorResponse({ status: 404, error: { message: '找不到' } }));
    component.emailForm.setValue({ email: 'a@example.com' });
    await component.send();
    expect(component.sentTo()).toBeNull();
    expect(component.message()).toEqual({ text: '找不到', isError: true });
  });

  it.each([
    ['code', '123'], ['password', 'short'], ['again', 'different'],
  ])('should not accept %s = "%s"', async (field, value) => {
    const { component } = await open();
    component.sentTo.set('a@example.com');
    component.resetForm.setValue({ code: '123456', password: 'password1', again: 'password1', [field]: value });
    await component.reset();
    expect(service.resetPassword).not.toHaveBeenCalled();
    expect(component.error(field as 'code', '不對')).toBe('不對');
  });

  it('should set the new password, log in and go back', async () => {
    const { fixture, component, go } = await open();
    component.emailForm.setValue({ email: 'a@example.com' });
    await component.send();
    component.resetForm.setValue({ code: ' 123456 ', password: 'password1', again: 'password1' });
    await component.reset();
    await fixture.whenStable();
    expect(service.resetPassword).toHaveBeenCalledWith('a@example.com', '123456', 'password1');
    expect(go).toHaveBeenCalledWith('/dictionary/poetry', { replaceUrl: true });
  });
});
