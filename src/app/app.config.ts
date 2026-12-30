import { ApplicationConfig, ErrorHandler, provideBrowserGlobalErrorListeners } from '@angular/core';
import { TitleStrategy, provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { provideClientHydration } from '@angular/platform-browser';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { AppErrorHandler } from './services/app-error-handler';
import { PageMeta } from './services/page-meta.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    // 不用 withEventReplay：等待後端時點的按鈕已經有反應，資料到齊後又重播一次，開關會自己彈回去
    provideClientHydration(),
    provideHttpClient(withFetch()),
    { provide: TitleStrategy, useExisting: PageMeta },
    { provide: ErrorHandler, useClass: AppErrorHandler }
  ]
};
