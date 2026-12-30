import { Routes } from '@angular/router';
import { Dictionary } from './dictionary';
import { ROUTE_URL } from '../../common/routes-url';

export const DICTIONARY_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: ROUTE_URL.CHARACTER },
  { path: ROUTE_URL.CHARACTER, title: '書法字典', data: { description: '輸入一句話，為每個字挑選甲骨、金文、小篆等字形，排進集字格臨寫。' }, component: Dictionary }, // 字典 /dictionary/character
  { path: ROUTE_URL.RADICAL, title: '部首檢字', data: { description: '不會打的字，從部首與筆畫找出來。' }, loadComponent: () => import('../radical/radical').then(c => c.Radical) }, // 部首 /dictionary/radical
  { path: ROUTE_URL.POETRY, title: '詩詞選字', data: { description: '從各朝代的名詩選字，排成集字格臨寫。' }, loadComponent: () => import('../poetry/poetry').then(c => c.Poetry) }, // 詩詞 /dictionary/poetry
  { path: ROUTE_URL.COUPLET, title: '春聯選字', data: { description: '挑選春聯的句子與字形，排出上聯、下聯與橫批。' }, loadComponent: () => import('../couplet/couplet').then(c => c.Couplet) }, // 春聯 /dictionary/couplet
  { path: ROUTE_URL.MONTH_ALIAS, title: '月份雅稱', data: { description: '查每個月份的雅稱，並寫出作品的落款。' }, loadComponent: () => import('../month-alias/month-alias').then(c => c.MonthAlias) }, // 月份雅稱 /dictionary/month-alias
];
