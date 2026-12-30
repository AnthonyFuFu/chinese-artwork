import { ErrorHandler, Injectable, inject, signal } from '@angular/core';

/** 未預期錯誤的提示；由 App 顯示在畫面上 */
@Injectable({ providedIn: 'root' })
export class ErrorNotice {
  readonly visible = signal(false);
}

/** 程式出錯時除了寫進主控台，也讓使用者知道可以怎麼做 */
@Injectable()
export class AppErrorHandler extends ErrorHandler {
  private readonly notice = inject(ErrorNotice);

  override handleError(error: unknown): void {
    super.handleError(error);
    this.notice.visible.set(true);
  }
}
