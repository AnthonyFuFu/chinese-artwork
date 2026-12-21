import { ArtworkItem } from '../models/item';

const NPM_TAIPEI = '國立故宮博物院';

/** 作品資料（之後改由 API 提供）；補上 imageUrl 即會以圖片取代題簽封面 */
export const ARTWORKS: ArtworkItem[] = [
  { id: 'travelers', title: '谿山行旅圖', category: 'painting', creator: '范寬', era: '北宋', medium: '絹本水墨', collection: NPM_TAIPEI },
  { id: 'clearing-snow', title: '快雪時晴帖', category: 'calligraphy', creator: '王羲之（唐摹本）', era: '東晉', medium: '紙本行書', collection: NPM_TAIPEI },
  { id: 'narcissus-basin', title: '青瓷無紋水仙盆', category: 'ceramics', creator: '汝窯', era: '北宋', medium: '青瓷', collection: NPM_TAIPEI },
  { id: 'jadeite-cabbage', title: '翠玉白菜', category: 'sculpture', creator: '佚名', era: '清', medium: '翠玉', collection: NPM_TAIPEI },
  { id: 'early-spring', title: '早春圖', category: 'painting', creator: '郭熙', era: '北宋・1072', medium: '絹本淺設色', collection: NPM_TAIPEI },
  { id: 'requiem', title: '祭姪文稿', category: 'calligraphy', creator: '顏真卿', era: '唐・758', medium: '紙本行書', collection: NPM_TAIPEI },
  { id: 'chicken-cup', title: '鬥彩雞缸杯', category: 'ceramics', creator: '景德鎮窯', era: '明・成化', medium: '鬥彩瓷', collection: NPM_TAIPEI },
  { id: 'olive-boat', title: '雕橄欖核舟', category: 'sculpture', creator: '陳祖章', era: '清・1737', medium: '橄欖核', collection: NPM_TAIPEI },
  { id: 'fuchun', title: '富春山居圖', category: 'painting', creator: '黃公望', era: '元・1350', medium: '紙本水墨（無用師卷）', collection: NPM_TAIPEI },
  { id: 'cold-food', title: '寒食帖', category: 'calligraphy', creator: '蘇軾', era: '北宋', medium: '紙本行書', collection: NPM_TAIPEI },
  { id: 'child-pillow', title: '白瓷嬰兒枕', category: 'ceramics', creator: '定窯', era: '北宋', medium: '白瓷', collection: NPM_TAIPEI },
  { id: 'qingming', title: '清明上河圖', category: 'painting', creator: '張擇端', era: '北宋', medium: '絹本設色', collection: '北京故宮博物院' },
];
