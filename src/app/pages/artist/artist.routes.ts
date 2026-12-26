import { Routes } from '@angular/router';
import { Artist } from './artist';
import { ResidentArtist } from '../resident-artist/resident-artist';
import { ROUTE_URL } from '../../common/routes-url';

export const ARTIST_ROUTES: Routes = [
  { path: '', component: Artist }, // 根路徑 Artist
  { path: ROUTE_URL.RESIDENT, component: ResidentArtist }, // 駐站藝術家 /artist/resident?id=
  { path: ROUTE_URL.DETAILS, component: Artist }, // 子路徑 /artist/details
];