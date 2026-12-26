import { Routes } from '@angular/router';
import { Dictionary } from './dictionary';
import { ROUTE_URL } from '../../common/routes-url';

export const DICTIONARY_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: ROUTE_URL.CHARACTER },
  { path: ROUTE_URL.CHARACTER, component: Dictionary }, // 字典 /dictionary/character
  { path: ROUTE_URL.RADICAL, loadComponent: () => import('../radical/radical').then(c => c.Radical) }, // 部首 /dictionary/radical
  { path: ROUTE_URL.POETRY, loadComponent: () => import('../poetry/poetry').then(c => c.Poetry) }, // 詩詞 /dictionary/poetry
  { path: ROUTE_URL.COUPLET, loadComponent: () => import('../couplet/couplet').then(c => c.Couplet) }, // 春聯 /dictionary/couplet
  { path: ROUTE_URL.MONTH_ALIAS, loadComponent: () => import('../month-alias/month-alias').then(c => c.MonthAlias) }, // 月份雅稱 /dictionary/month-alias
];
