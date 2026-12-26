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

/** 和藝術家（或會員）的一個對話 */
export interface ChatRoomItem {
  id: number;
  artistId: number;
  /** 對方的姓名與頭像 */
  name: string;
  avatarUrl: string;
  lastText: string;
  /** 1970 年起的毫秒數 */
  lastTime: number;
  unread: number;
}

export interface ChatMessageItem {
  id: number;
  text: string;
  time: number;
  isMine: boolean;
  /** 詢問的作品名稱 */
  artwork: string | null;
}

/** 駐站藝術家：在墨山河有帳號、會員可以聯絡的人 */
export interface ResidentArtistItem {
  id: number;
  name: string;
  courtesyName: string | null;
  pseudonymName: string | null;
  bio: string | null;
  imageUrl?: string;
  works: ResidentWorkItem[];
}

export interface ResidentWorkItem {
  id: number;
  title: string;
  description: string;
  category: string;
  style: string;
  dimension: string | null;
  year: number | null;
  /** 新臺幣；沒有在販售時為 null */
  price: number | null;
  sale: 'available' | 'sold' | 'none';
  images: string[];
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

/** 印章蓋的位置：引首章、壓角章、落款章（齋號、字號）、姓名章 */
export type SealKind = 'opening' | 'corner' | 'studio' | 'name';

/** 登入中的帳號；會員與藝術家共用，圖片都是完整網址，沒有時為空字串 */
export interface MemberItem {
    kind: 'member' | 'artist';
    account: string;
    name: string;
    email: string;
    /** 藝術家的貢獻以姓名統計，不能自行改名 */
    canRename: boolean;
    avatarUrl: string;
    seals: Record<SealKind, string>;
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

export interface CoupletItem {
  id: number;
  /** 七言春聯、馬年春聯、橫批、吉語等 */
  type: string;
  /** 橫批與吉語為整句 */
  upper: string;
  /** 橫批與吉語沒有下聯 */
  lower: string | null;
  /** 原本搭配的橫批 */
  banner: string | null;
  note: string | null;
}

/** 指同一段時間的雅稱 */
export interface AliasGroup {
  /** 農曆月份（一月），或季節、其他 */
  period: string;
  /** 所指的時間：一月、一月節氣、一月初一、春季 */
  title: string;
  names: { name: string; note: string | null }[];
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

/** 格內輔助線；none 為無框，也沒有格線 */
export type GuideStyle = 'cross' | 'nine' | 'none';

/** 紙張：集字格（宣紙）或春聯（紅紙） */
export type PaperKind = 'grid' | 'couplet';

/** 春聯樣式：三聯式、二聯式（七言）、四字 */
/** 正在編輯紙上的哪一部分 */
export type WritingPart = 'body' | 'signature';

export type CoupletKind = 'triple' | 'pair' | 'four';

/** 集字格與春聯的設定 */
export interface GridSettings {
  paper: PaperKind;

  columns: number;
  rows: number;
  emptyRows: number;
  guide: GuideStyle;
  /** 無框時是否畫中心虛線 */
  centerLine: boolean;
  /** 格子高度相對於寬度的倍數 */
  ratio: number;

  /** 在空白行寫落款的小字 */
  signature: boolean;
  /** 落款的行數 */
  signatureLines: 1 | 2;
  /** 落款沒有格子，只能選擇是否畫中心虛線 */
  signatureCenterLine: boolean;
  /** 蓋上登入帳號的印章 */
  seals: boolean;

  couplet: CoupletKind;
  /** 橫批字數 */
  banner: 4 | 7;
  /** 四字春聯的幅數 */
  strips: number;
}
