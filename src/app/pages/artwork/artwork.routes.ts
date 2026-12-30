import { Routes } from '@angular/router';
import { Artwork } from './artwork';
import { ROUTE_URL } from '../../common/routes-url';

export const ARTWORK_ROUTES: Routes = [
  { path: '', title: '作品', data: { canonical: '/artwork', description: '欣賞歷代書畫名作，依類型瀏覽。' }, component: Artwork }, // 根路徑 Artwork
  { path: ROUTE_URL.GALLERY, title: '作品', data: { canonical: '/artwork' }, component: Artwork }, // 子路徑 /artwork/gallery
];