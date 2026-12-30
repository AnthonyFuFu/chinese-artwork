import { RenderMode, ServerRoute } from '@angular/ssr';
import { ROUTE_URL } from './common/routes-url';
import { environment } from '../environments/environment';

/** 建置時已上架的文章各產生一頁；後端連不上時略過，由 404.html 在瀏覽器端顯示 */
async function getArticleParams(): Promise<{ id: string }[]> {
    try {
        const response = await fetch(`${environment.baseUrl}/api/news`, { signal: AbortSignal.timeout(10_000) });
        const news: { id: number }[] = response.ok ? await response.json() : [];
        return news.map(({ id }) => ({ id: String(id) }));
    } catch {
        return [];
    }
}

export const serverRoutes: ServerRoute[] = [
    { path: '', renderMode: RenderMode.Prerender },
    { path: ROUTE_URL.INDEX, renderMode: RenderMode.Prerender },
    { path: ROUTE_URL.ARTIST, renderMode: RenderMode.Prerender },
    { path: `${ROUTE_URL.ARTIST}/${ROUTE_URL.DETAILS}`, renderMode: RenderMode.Prerender },
    { path: `${ROUTE_URL.ARTIST}/${ROUTE_URL.RESIDENT}`, renderMode: RenderMode.Prerender },
    { path: ROUTE_URL.ARTWORK, renderMode: RenderMode.Client },
    { path: `${ROUTE_URL.ARTWORK}/${ROUTE_URL.GALLERY}`, renderMode: RenderMode.Client },
    { path: ROUTE_URL.DICTIONARY, renderMode: RenderMode.Prerender },
    { path: `${ROUTE_URL.DICTIONARY}/${ROUTE_URL.CHARACTER}`, renderMode: RenderMode.Prerender },
    { path: `${ROUTE_URL.DICTIONARY}/${ROUTE_URL.RADICAL}`, renderMode: RenderMode.Prerender },
    { path: `${ROUTE_URL.DICTIONARY}/${ROUTE_URL.POETRY}`, renderMode: RenderMode.Prerender },
    { path: `${ROUTE_URL.DICTIONARY}/${ROUTE_URL.COUPLET}`, renderMode: RenderMode.Prerender },
    { path: `${ROUTE_URL.DICTIONARY}/${ROUTE_URL.MONTH_ALIAS}`, renderMode: RenderMode.Prerender },
    { path: ROUTE_URL.SEARCH, renderMode: RenderMode.Prerender },
    {
        path: `${ROUTE_URL.NEWS}/:id`,
        renderMode: RenderMode.Prerender,
        getPrerenderParams: getArticleParams
    },
    {
        path: `${ROUTE_URL.FEATURED}/:id`,
        renderMode: RenderMode.Prerender,
        getPrerenderParams: getArticleParams
    },
    { path: ROUTE_URL.LOGIN, renderMode: RenderMode.Prerender },
    { path: ROUTE_URL.REGISTER, renderMode: RenderMode.Prerender },
    { path: ROUTE_URL.FORGOT_PASSWORD, renderMode: RenderMode.Prerender },
    { path: ROUTE_URL.PROFILE, renderMode: RenderMode.Prerender },
    { path: ROUTE_URL.SETTINGS, renderMode: RenderMode.Prerender },
    { path: ROUTE_URL.MESSAGES, renderMode: RenderMode.Prerender },
    { path: ROUTE_URL.FEEDBACK, renderMode: RenderMode.Prerender },
    { path: ROUTE_URL.ABOUT, renderMode: RenderMode.Prerender },
    { path: ROUTE_URL.CONTACT, renderMode: RenderMode.Prerender },
    { path: ROUTE_URL.PRIVACY, renderMode: RenderMode.Prerender },
    { path: ROUTE_URL.TERMS, renderMode: RenderMode.Prerender },
    // 不存在的網址由 404.html 在瀏覽器端顯示
    { path: '**', renderMode: RenderMode.Client }
];
