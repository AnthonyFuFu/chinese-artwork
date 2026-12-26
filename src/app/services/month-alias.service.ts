import { Injectable } from '@angular/core';
import { AliasGroup } from '../common/models/item';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class MonthAliasService extends ApiService {
  /** 月份、季節、節氣與每一天的雅稱，已依時間排好 */
  readonly groups = this.load<AliasGroup[]>(() => 'api/month-alias', []);
}
