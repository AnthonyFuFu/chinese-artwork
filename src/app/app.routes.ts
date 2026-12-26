import { Routes } from '@angular/router';
import { ROUTE_URL } from './common/routes-url';
import { Main } from './layout/main/main';
import { Show } from './layout/show/show';

/** 說明頁共用同一個元件，網址就是 site_pages.json 裡的 id */
const INFO_ROUTES: Routes = [ROUTE_URL.ABOUT, ROUTE_URL.CONTACT, ROUTE_URL.PRIVACY, ROUTE_URL.TERMS].map((path) => ({
    path,
    data: { page: path },
    loadComponent: () => import('./pages/info/info').then(c => c.Info)
}));

export const routes: Routes = [
    // 展示頁：首頁、藝術家、作品、搜尋
    {
        path: '',
        component: Show,
        children: [
            {
                path: '',
				loadComponent: () => import('./pages/index/index').then(c => c.Index)
            },
            {
                path: ROUTE_URL.INDEX,
                loadComponent: () => import('./pages/index/index').then(c => c.Index)
            },
            {
                path: ROUTE_URL.ARTIST,
                loadChildren: () => import('./pages/artist/artist.routes').then(m => m.ARTIST_ROUTES), // 懶加載 Artist 模塊
            },
            {
                path: ROUTE_URL.ARTWORK,
                loadChildren: () => import('./pages/artwork/artwork.routes').then(m => m.ARTWORK_ROUTES), // 懶加載 Artwork 模塊
            },
            {
                path: ROUTE_URL.SEARCH,
                loadComponent: () => import('./pages/search-results/search-results').then(c => c.SearchResults)
            },
            {
                path: `${ROUTE_URL.NEWS}/:id`,
                data: { collection: ROUTE_URL.NEWS },
                loadComponent: () => import('./pages/article/article').then(c => c.Article)
            },
            {
                path: `${ROUTE_URL.FEATURED}/:id`,
                data: { collection: ROUTE_URL.FEATURED },
                loadComponent: () => import('./pages/article/article').then(c => c.Article)
            },
            ...INFO_ROUTES
        ]
    },
	// 工作區：字典、部首、詩詞與帳號
	{
	    path: '',
	    component: Main,
	    children: [
	        {
		        path: ROUTE_URL.DICTIONARY,
		        loadChildren: () => import('./pages/dictionary/dictionary.routes').then(m => m.DICTIONARY_ROUTES), // 懶加載 Dictionary 模塊
	        },
	        {
		        path: ROUTE_URL.LOGIN,
		        loadComponent: () => import('./pages/login/login').then(c => c.Login)
	        },
	        {
		        path: ROUTE_URL.REGISTER,
		        loadComponent: () => import('./pages/register/register').then(c => c.Register)
	        },
	        {
		        path: ROUTE_URL.FORGOT_PASSWORD,
		        loadComponent: () => import('./pages/forgot-password/forgot-password').then(c => c.ForgotPassword)
	        },
	        {
		        path: ROUTE_URL.PROFILE,
		        loadComponent: () => import('./pages/profile/profile').then(c => c.Profile)
	        },
	        {
		        path: ROUTE_URL.SETTINGS,
		        loadComponent: () => import('./pages/settings/settings').then(c => c.Settings)
	        },
	        {
		        path: ROUTE_URL.MESSAGES,
		        loadComponent: () => import('./pages/messages/messages').then(c => c.Messages)
	        },
	        {
		        path: ROUTE_URL.FEEDBACK,
		        loadComponent: () => import('./pages/feedback/feedback').then(c => c.Feedback)
	        },
	    ]
	},
	{
		path: '**', redirectTo: ''
	}
];
