import { Injectable } from '@angular/core';
import { CoupletItem } from '../common/models/item';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class CoupletService extends ApiService {
  /** 春聯、橫批與四字吉語 */
  readonly couplets = this.load<CoupletItem[]>(() => 'api/couplet', []);
}
