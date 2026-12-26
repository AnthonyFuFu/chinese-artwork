import { provideHttpClient, withInterceptors, HttpErrorResponse, HttpResponse, HttpRequest } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AccountService } from '../../services/account.service';
import { RESPONSES } from '../../../testing/responses';
import { Profile } from './profile';

describe('Profile', () => {
  let requests: HttpRequest<unknown>[];
  let status: number;

  const open = async () => {
    const fixture = TestBed.createComponent(Profile);
    await new Promise((resolve) => setTimeout(resolve)); // 等上次的登入確認完
    await fixture.whenStable();
    return { fixture, component: fixture.componentInstance, page: fixture.nativeElement as HTMLElement, account: TestBed.inject(AccountService) };
  };

  beforeEach(() => {
    localStorage.clear();
    requests = [];
    status = 200;
    const profile = RESPONSES['/api/account'](new URLSearchParams()) as object;
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(
          withInterceptors([
            (request) => {
              requests.push(request);
              if (status !== 200) return throwError(() => new HttpErrorResponse({ status, error: { message: '原因' } }));
              const body = request.url.endsWith('/login') ? { token: 'new', profile } : { ...profile, ...(request.method === 'PUT' ? (request.body as object) : {}) };
              return of(new HttpResponse({ status, body }));
            },
          ]),
        ),
      ],
    });
  });

  it('should ask guests to log in', async () => {
    const { page } = await open();
    expect(page.querySelector('form')).toBeNull();
    expect(page.querySelector('.guest a')).toBeTruthy();
    expect(requests).toEqual([]);
  });

  it('should restore the session and show the four seals', async () => {
    localStorage.setItem('token', 'saved');
    const { page, component, account } = await open();
    expect(requests[0].headers.get('Authorization')).toBe('Bearer saved');
    expect(component.form.getRawValue().name).toBe('王小明');
    expect(page.querySelectorAll('.seal').length).toBe(4);
    expect(page.querySelectorAll('.seal img').length).toBe(3);
    expect(account.member()!.seals.opening).toMatch(/\/upload\/images\/account\/a\.png$/);
  });

  it('should log out when the session has expired, but not when the server is down', async () => {
    localStorage.setItem('token', 'saved');
    status = 500;
    await open();
    expect(localStorage.getItem('token')).toBe('saved');
    status = 401;
    await expect(TestBed.inject(AccountService).saveProfile('a', 'b')).rejects.toBeTruthy();
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('should reject invalid input and save trimmed values', async () => {
    const { component, account } = await open();
    await account.login('tester', 'secret');
    component.form.setValue({ name: '  ', email: 'nope' });
    component.form.markAsDirty();
    await component.save();
    expect(requests.length).toBe(1);

    component.form.setValue({ name: ' 小華 ', email: 'a@example.com' });
    await component.save();
    expect(account.member()!.name).toBe('小華');
    expect(component.message()).toEqual({ text: '已儲存', isError: false });

    component.form.patchValue({ name: '改到一半' });
    component.cancel();
    expect(component.form.getRawValue().name).toBe('小華');
  });

  it('should explain why saving failed', async () => {
    const { component, account } = await open();
    await account.login('tester', 'secret');
    component.form.setValue({ name: '小華', email: 'a@example.com' });
    status = 400;
    await component.save();
    expect(component.message()).toEqual({ text: '原因', isError: true });
  });
});
