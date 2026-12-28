import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { CharacterTile } from '../character-tile/character-tile';
import { CharacterItem, FontItem, FontSelection } from '../../common/models/item';

const MAX_TILE_WIDTH = 116;
/** 再窄的手機，一開始也要完整看到這麼多個字形 */
const MIN_VISIBLE_TILES = 3;
const COMPACT_GAP = 8;
const NEXT_TILE_PEEK = 16;
/** 手機版一列左側的內距與左右框線，見 character-row.css */
const ROW_INSET = 16;
const LOADED_TILES = 16;

@Component({
  selector: 'app-character-row',
  standalone: true,
  imports: [CommonModule, CarouselModule, MatIconModule, CharacterTile],
  templateUrl: './character-row.html',
  styleUrl: './character-row.css',
})
export class CharacterRow {
  /** 依搜尋文字順序排列，同一個字可重複出現 */
  readonly characters = input.required<CharacterItem[]>();
  /** 各列目前選到的字形，索引與 characters 對應 */
  readonly selections = input<(FontSelection | null)[]>([]);
  /** 各列在紙上的位置；放不下的列為 null 或沒有 */
  readonly positions = input<(string | null)[]>([]);
  /** 某一列沒有字形時顯示的說明 */
  readonly emptyText = input('字典還沒有收錄這個字');

  /** 以列的索引（而非文字）識別，重複的字才能各自選擇 */
  readonly fontSelected = output<{ index: number; font: FontSelection }>();

  private readonly hostWidth = signal(Infinity);

  /** 每個字形卡片的寬度（px）。手機上縮小，讓一開始就完整看到 3 個字形，並露出下一個的邊緣 */
  protected readonly tileWidth = computed(() => {
    const room = this.hostWidth() - ROW_INSET - NEXT_TILE_PEEK;
    return Math.min(MAX_TILE_WIDTH, Math.floor(room / MIN_VISIBLE_TILES) - COMPACT_GAP);
  });

  // 輪播選項配置
  protected readonly carouselOptions = computed<OwlOptions>(() => ({
    loop: false,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: true,
    dots: false,
    nav: false, // 禁用導航按鈕
    margin: this.tileWidth() < MAX_TILE_WIDTH ? COMPACT_GAP : 12, // 卡片間距
    autoWidth: true, // 卡片固定寬度，由 [width] 指定
    lazyLoad: true, // 啟用延遲加載提高性能
    // 從目前位置起載入幾張；要比最寬的畫面放得下的多，否則露出來的卡片會是空白
    items: LOADED_TILES,
    responsive: { 0: { items: LOADED_TILES } }, // 有 responsive 才會在視窗縮放時重算
  }));

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    // 輪播只在視窗縮放時重算可拖曳範圍；側邊欄或集字格展開 / 收合改變寬度時也要通知它
    afterNextRender(() => {
      let width = host.offsetWidth;
      this.hostWidth.set(width);
      let timer: ReturnType<typeof setTimeout>;
      const observer = new ResizeObserver(() => {
        if (host.offsetWidth === width) return;
        width = host.offsetWidth;
        this.hostWidth.set(width);
        clearTimeout(timer);
        timer = setTimeout(() => window.dispatchEvent(new Event('resize')), 150);
      });
      observer.observe(host);
      destroyRef.onDestroy(() => {
        clearTimeout(timer);
        observer.disconnect();
      });
    });
  }

  /** 按下時的水平位置，用來分辨點選與拖曳輪播 */
  protected pressX = 0;

  onTileClick(event: MouseEvent, index: number, character: string, font: FontItem): void {
    // 拖曳放開時瀏覽器仍會送出 click，不應視為選字；detail 為 0 是鍵盤或輔助工具觸發，沒有座標
    if (event.detail > 0 && Math.abs(event.clientX - this.pressX) > 6) return;
    this.selectFont(index, character, font);
  }

  selectFont(index: number, character: string, { fontName, imageUrl }: FontItem): void {
    this.fontSelected.emit({ index, font: { character, fontName, imageUrl } });
  }

  isSelected(index: number, fontName: string): boolean {
    return this.selections()[index]?.fontName === fontName;
  }
}
