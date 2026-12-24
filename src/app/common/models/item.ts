export interface ApiResponse {
    status: number;
    message: string[];
    messageLength: number
    data: any;
}

export interface BreadcrumbItem {
  label: string;
  link: string;
  icon?: string;
}

export interface MenuItem {
  icon: string;
  label: string;
  link: string;
  description?: string;
  submenu?: {label: string, link: string}[];
}

export interface FontItem {
  category: string;
  fontName: string;
  imageUrl: string;
}

/** 使用者為某一格選定的字形 */
export interface FontSelection {
  character: string;
  fontName: string;
  imageUrl: string;
}

export interface CharacterItem {
  character: string;
  fonts: FontItem[];
}

export interface MessageItem {
  text: string;
  isUser: boolean;
  timestamp: Date;
  avatar?: string;
  firstChar?: string;
}

export interface NewsItem {
  id: string;
  title: string;
  content: string;
  type: 'event' | 'news' | 'exhibition' | 'update';
  date: string;
  imageUrl?: string;
  link?: string;
  linkText?: string;
}

export interface CardItem {
  id: string;
  title: string;
  content: string;
  type: 'event' | 'news' | 'exhibition' | 'update';
  date: string;
  imageUrl?: string;
  link?: string;
  linkText?: string;
}

export interface MemberItem {
    displayName: string;
    fullName: string;
    email: string;
    avatarUrl: string;
}

export interface BannerItem {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  imageUrl?: string;
  buttonText?: string;
  buttonLink?: string;
  alignment?: 'left' | 'center' | 'right';
}

/** 篩選分頁；value 為 null 代表「全部」 */
export interface FilterOption {
  value: string | null;
  label: string;
}

export type ArtistPeriod = 'ancient' | 'modern' | 'contemporary';

export interface ArtistItem {
  id: string;
  name: string;
  period: ArtistPeriod;
  /** 朝代與生卒年 */
  era: string | null;
  field: string | null;
  bio: string | null;
  works: string[];
  imageUrl?: string;
}

export interface ArtworkItem {
  id: string;
  title: string;
  /** 分類代碼，用於篩選與封面配色 */
  category: string;
  categoryName: string;
  /** 作者或窯口 */
  creator: string;
  era: string | null;
  medium: string | null;
  dimension: string | null;
  collection: string | null;
  imageUrl?: string;
}

/** 有詳細頁的文章（最新消息、精選專題） */
export interface ArticleItem extends NewsItem {
  /** 內文段落 */
  body: string[];
}

export interface PoemItem {
  id: number;
  title: string;
  /** 一行一聯，詞曲以段落分行 */
  content: string;
  category: string | null;
}

export interface PoetItem {
  id: number;
  name: string;
  courtesyName: string | null;
  pseudonymName: string | null;
  description: string | null;
  poems: PoemItem[];
}

export interface DynastyItem {
  id: number;
  name: string;
  description: string | null;
  authors: PoetItem[];
}

export interface RadicalItem {
  radical: string;
  /** 作偏旁時的變形，例如 水 → 氵；沒有則為空字串 */
  variants: string;
  strokes: number;
  /** 字典收錄的所屬字，依部首外筆畫分組 */
  groups: { strokes: number; characters: string[] }[];
  count: number;
}

export type GuideStyle = 'cross' | 'nine';

/** 集字格的預設設定 */
export interface GridDefaults {
  columns: number;
  rows: number;
  emptyRows: number;
  guide: GuideStyle;
  /** 格子高度相對於寬度的倍數 */
  ratio: number;
}
