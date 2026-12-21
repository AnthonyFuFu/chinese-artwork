import { RenderMode, ServerRoute } from '@angular/ssr';
import { ROUTE_URL } from './common/routes-url';
import { FEATURED, NEWS } from './common/data/articles';

export const serverRoutes: ServerRoute[] = [
    { path: '', renderMode: RenderMode.Prerender },
    { path: ROUTE_URL.INDEX, renderMode: RenderMode.Prerender },
    { path: ROUTE_URL.ARTIST, renderMode: RenderMode.Prerender },
    { path: `${ROUTE_URL.ARTIST}/${ROUTE_URL.DETAILS}`, renderMode: RenderMode.Prerender },
    { path: ROUTE_URL.ARTWORK, renderMode: RenderMode.Client },
    { path: `${ROUTE_URL.ARTWORK}/${ROUTE_URL.GALLERY}`, renderMode: RenderMode.Client },
    { path: ROUTE_URL.DICTIONARY, renderMode: RenderMode.Prerender },
    { path: `${ROUTE_URL.DICTIONARY}/${ROUTE_URL.CHARACTER}`, renderMode: RenderMode.Prerender },
    { path: `${ROUTE_URL.DICTIONARY}/${ROUTE_URL.RADICAL}`, renderMode: RenderMode.Prerender },
    {
        path: `${ROUTE_URL.NEWS}/:id`,
        renderMode: RenderMode.Prerender,
        getPrerenderParams: async () => NEWS.map(({ id }) => ({ id }))
    },
    {
        path: `${ROUTE_URL.FEATURED}/:id`,
        renderMode: RenderMode.Prerender,
        getPrerenderParams: async () => FEATURED.map(({ id }) => ({ id }))
    },
    { path: ROUTE_URL.PROFILE, renderMode: RenderMode.Prerender },
    { path: ROUTE_URL.SETTINGS, renderMode: RenderMode.Prerender },
    { path: '**', renderMode: RenderMode.Prerender }
];
