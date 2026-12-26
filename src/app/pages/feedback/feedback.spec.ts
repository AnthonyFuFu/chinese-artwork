import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AccountService } from '../../services/account.service';
import { Feedback } from './feedback';

describe('Feedback', () => {
  const request = vi.fn(async (): Promise<unknown> => ({}));

  const open = async (email?: string) => {
    request.mockClear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AccountService, useValue: { member: signal(email ? { email } : null), request } }],
    });
    const fixture = TestBed.createComponent(Feedback);
    await fixture.whenStable();
    return { component: fixture.componentInstance, fixture };
  };

  it('should need content and a valid or empty email', async () => {
    const { component } = await open();
    component.form.patchValue({ content: '  ' });
    await component.send();
    expect(component.message()).toBe('請寫下內容');
    component.form.patchValue({ content: '字形有誤', email: 'nope' });
    await component.send();
    expect(component.message()).toContain('電子郵件');
    expect(request).not.toHaveBeenCalled();
  });

  it('should fill in the member email and thank the sender', async () => {
    const { component, fixture } = await open('a@example.com');
    component.form.patchValue({ type: 'suggestion', content: '希望有行草' });
    await component.send();
    expect(request).toHaveBeenCalledWith('POST', 'api/feedback', { type: 'suggestion', content: '希望有行草', email: 'a@example.com', source: 'web' });
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('已經送出');
  });

  it('should keep the text when sending fails', async () => {
    const { component } = await open();
    request.mockRejectedValueOnce(new HttpErrorResponse({ status: 429, error: { message: '太多次' } }));
    component.form.patchValue({ content: '內容' });
    await component.send();
    expect(component.message()).toBe('太多次');
    expect(component.form.value.content).toBe('內容');
  });
});
