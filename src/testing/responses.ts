const font = (character: string, category: string, n: number) => ({
  category,
  fontName: `${category} ${n}`,
  imageUrl: `/upload/images/dictionary/${character}/${category}/${character}_${category}_${n}.png`,
});

const ARTICLES = ['講座', '色彩的力量', '術語', '夥伴'].map((title, i) => ({
  id: i + 1, title, content: '摘要', type: 'news', date: '2024-03-20', imageUrl: null, linkText: null, body: ['內文'],
}));

const STROKES = [6, 23, 31, 34, 23, 29, 20, 9, 11, 8, 6, 4, 4, 2, 1, 2, 1];
const KNOWN: Record<number, [string, string, string]> = { 84: ['水', '氵氺', '永海'], 166: ['金', '', '鋼'] };

/** 後端 API 的固定回應，單元測試與版面檢查（e2e）共用 */
export const RESPONSES: Record<string, (params: URLSearchParams) => unknown> = {
  '/api/news': () => ARTICLES,
  '/api/news/banners': () => [
    { id: 1, newsId: 2, title: '橫幅', subtitle: null, description: null, imageUrl: null, buttonText: '看', alignment: 'left' },
  ],
  '/api/famousArtist': () => [
    { id: 1, name: '王羲之', period: 'ancient', era: '東晉', field: '書法', bio: '書聖', works: ['蘭亭集序'], imageUrl: null },
    { id: 2, name: '于右任', period: 'modern', era: null, field: null, bio: null, works: [], imageUrl: '/upload/a.jpg' },
  ],
  '/api/famousArtwork': () => [
    { id: 1, title: '祭姪文稿', category: 'calligraphy', categoryName: '字畫', creator: '顏真卿', era: '唐', medium: '紙本行書', dimension: null, collection: '故宮', imageUrl: null },
    { id: 2, title: '鬥彩雞缸杯', category: 'ceramics', categoryName: '陶瓷', creator: '景德鎮窯', era: '明', medium: '瓷', dimension: null, collection: null, imageUrl: null },
  ],
  '/api/poetry': () => [
    { id: 1, name: '周', description: null, authors: [{ id: 5, name: '詩經', courtesyName: null, pseudonymName: null, description: null, poems: [{ id: 5, title: '關雎', content: '關關雎鳩，在河之洲。', category: null }] }] },
    { id: 4, name: '唐', description: '詩', authors: [
      { id: 1, name: '李白', courtesyName: '太白', pseudonymName: '青蓮居士', description: '詩仙', poems: [{ id: 1, title: '靜夜思', content: '床前明月光，疑是地上霜。\n舉頭望明月，低頭思故鄉。', category: '思鄉' }] },
      { id: 2, name: '杜甫', courtesyName: '子美', pseudonymName: null, description: '詩聖', poems: [{ id: 2, title: '春望', content: '國破山河在', category: null }, { id: 3, title: '登高', content: '風急天高猿嘯哀', category: null }] },
    ] },
  ],
  '/api/couplet': () => [
    { id: 1, type: '七言春聯', upper: '天增歲月人增壽', lower: '春滿乾坤福滿門', banner: null, note: null },
    { id: 2, type: '馬年春聯', upper: '黃鶯婉囀迎豐歲', lower: '金馬奔騰耀眾星', banner: '金曲金鐘金馬讚', note: '用來測試的備註' },
    { id: 3, type: '橫批', upper: '三陽開泰', lower: null, banner: null, note: null },
    { id: 4, type: '橫批', upper: '國泰民安', lower: null, banner: null, note: null },
  ],
  '/api/month-alias': () => [
    { period: '一月', title: '一月', names: [{ name: '孟春', note: null }, { name: '元月', note: null }] },
    { period: '一月', title: '一月節氣', names: [{ name: '立春', note: '國曆2月4、5日' }] },
    { period: '八月', title: '八月十五', names: [{ name: '中秋', note: null }] },
    { period: '季節', title: '春季', names: [{ name: '陽春', note: null }] },
  ],
  '/api/account': () => ({
    kind: 'member', account: 'tester', name: '王小明', email: 'tester@example.com', canRename: true, avatarUrl: null,
    seals: { opening: '/upload/images/account/a.png', corner: '/upload/images/account/b.png', studio: '/upload/images/account/c.png', name: null },
  }),
  '/api/resident-artist': () => [
    {
      id: 1, name: '林墨', courtesyName: '子墨', pseudonymName: '山河居士', bio: '專攻行草與篆刻。', imageUrl: null,
      works: [
        { id: 7, title: '千里江山', description: '行書橫幅', category: '字畫', style: '行書', dimension: '35×70 cm', year: 2025, price: 12800, sale: 'available', images: [] },
        { id: 8, title: '山高水長', description: '白文印', category: '印章', style: '印篆', dimension: null, year: null, price: null, sale: 'sold', images: ['/upload/a.jpg', '/upload/b.jpg'] },
      ],
    },
    { id: 2, name: '陳硯', courtesyName: null, pseudonymName: null, bio: null, imageUrl: null, works: [] },
  ],
  '/api/chat/rooms': () => [
    { id: 5, artistId: 2, name: '陳硯', avatarUrl: null, lastText: '好的，謝謝您的詢問，作品下週可以寄出', lastTime: 1767000000000, unread: 2 },
  ],
  '/api/chat/rooms/5/messages': (params) => params.has('after') ? [] : [
    { id: 11, text: '您好，我想購買這件作品，請問還在嗎？', time: 1766990000000, isMine: true, artwork: '千里江山' },
    { id: 12, text: '好的，謝謝您的詢問，作品下週可以寄出', time: 1767000000000, isMine: false, artwork: null },
  ],
  '/api/account/options': () => ({ email: true, google: true }),
  '/api/dictionary/styles': () => ['甲骨', '小篆'],
  '/api/dictionary/characters': (params) =>
    [...(params.get('q') ?? '')]
      .filter((character) => '天地人'.includes(character))
      .map((character) => ({ character, fonts: [font(character, '甲骨', 1), font(character, '甲骨', 2), font(character, '小篆', 1)] })),
  '/api/dictionary/radicals': () =>
    STROKES.flatMap((size, i) => Array<number>(size).fill(i + 1)).map((strokes, i) => {
      const [radical, variants, characters] = KNOWN[i] ?? [`#${i}`, '', ''];
      return { radical, variants, strokes, count: characters.length, groups: characters ? [{ strokes: 1, characters: [...characters] }] : [] };
    }),
};
