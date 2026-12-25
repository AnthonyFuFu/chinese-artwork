import { HttpErrorResponse, HttpResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { RESPONSES } from './responses';

/** 測試用的後端：以固定資料回應 API；failing 為 true 時一律回 500 */
export function provideFakeApi({ failing = false } = {}) {
  return provideHttpClient(
    withInterceptors([
      (request) => {
        const { pathname, searchParams } = new URL(request.urlWithParams, 'http://localhost');
        const respond = RESPONSES[pathname];
        if (failing || !respond) return throwError(() => new HttpErrorResponse({ status: failing ? 500 : 404, url: request.url }));
        return of(new HttpResponse({ status: 200, body: respond(searchParams) }));
      },
    ]),
  );
}
