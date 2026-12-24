import { Injectable } from '@angular/core';
import { DynastyItem } from '../common/models/item';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class PoetryService extends ApiService {
  /** 朝代 → 作者 → 詩詞 */
  readonly dynasties = this.load<DynastyItem[]>(() => 'api/poetry', []);
}
