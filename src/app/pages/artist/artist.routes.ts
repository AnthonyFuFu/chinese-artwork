import { Routes } from '@angular/router';
import { Artist } from './artist';
import { ResidentArtist } from '../resident-artist/resident-artist';
import { ROUTE_URL } from '../../common/routes-url';

export const ARTIST_ROUTES: Routes = [
  { path: '', title: '藝術家', data: { canonical: '/artist', description: '認識歷代書畫名家，以及可以聯絡的駐站藝術家。' }, component: Artist }, // 根路徑 Artist
  { path: ROUTE_URL.RESIDENT, title: '駐站藝術家', component: ResidentArtist }, // 駐站藝術家 /artist/resident?id=
  { path: ROUTE_URL.DETAILS, title: '藝術家', data: { canonical: '/artist' }, component: Artist }, // 子路徑 /artist/details
];