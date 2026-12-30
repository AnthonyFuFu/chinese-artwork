import { Routes } from '@angular/router';
import { ROUTE_URL } from './common/routes-url';
import { Main } from './layout/main/main';
import { Show } from './layout/show/show';
import SITE_PAGES from './content/site_pages.json';

/** 說明頁共用同一個元件，網址就是 site_pages.json 裡的 id */
const INFO_ROUTES: Routes = [ROUTE_URL.ABOUT, ROUTE_URL.CONTACT, ROUTE_URL.PRIVACY, ROUTE_URL.TERMS].map((path) => ({
    path,
    title: SITE_PAGES.find(({ id }) => id === path)?.title,
    data: { page: path, description: SITE_PAGES.find(({ id }) => id === path)?.lead },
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
                data: { canonical: '' },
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
                title: '搜尋',
                data: { noindex: true },
                loadComponent: () => import('./pages/search-results/search-results').then(c => c.SearchResults)
            },
            {
                path: `${ROUTE_URL.NEWS}/:id`,
                title: '最新消息',
                data: { collection: ROUTE_URL.NEWS },
                loadComponent: () => import('./pages/article/article').then(c => c.Article)
            },
            {
                path: `${ROUTE_URL.FEATURED}/:id`,
                title: '精選專題',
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
		        title: '登入',
		        data: { noindex: true },
		        loadComponent: () => import('./pages/login/login').then(c => c.Login)
	        },
	        {
		        path: ROUTE_URL.REGISTER,
		        title: '註冊',
		        data: { noindex: true },
		        loadComponent: () => import('./pages/register/register').then(c => c.Register)
	        },
	        {
		        path: ROUTE_URL.FORGOT_PASSWORD,
		        title: '忘記密碼',
		        data: { noindex: true },
		        loadComponent: () => import('./pages/forgot-password/forgot-password').then(c => c.ForgotPassword)
	        },
	        {
		        path: ROUTE_URL.PROFILE,
		        title: '個人資料',
		        data: { noindex: true },
		        loadComponent: () => import('./pages/profile/profile').then(c => c.Profile)
	        },
	        {
		        path: ROUTE_URL.SETTINGS,
		        title: '設定',
		        data: { noindex: true },
		        loadComponent: () => import('./pages/settings/settings').then(c => c.Settings)
	        },
	        {
		        path: ROUTE_URL.MESSAGES,
		        title: '訊息',
		        data: { noindex: true },
		        loadComponent: () => import('./pages/messages/messages').then(c => c.Messages)
	        },
	        {
		        path: ROUTE_URL.FEEDBACK,
		        title: '意見回報',
		        data: { description: '發現錯字、字形有誤或功能有問題，都可以在這裡告訴我們。' },
		        loadComponent: () => import('./pages/feedback/feedback').then(c => c.Feedback)
	        },
	    ]
	},
	{
		path: '',
		component: Show,
		children: [
			{
				path: '**',
				title: '找不到頁面',
				data: { noindex: true },
				loadComponent: () => import('./pages/not-found/not-found').then(c => c.NotFound)
			}
		]
	}
];
