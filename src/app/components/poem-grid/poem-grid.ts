import { Component, OnInit, OnChanges, Input, ElementRef, ViewChild, Renderer2, RendererStyleFlags2, AfterViewInit, DestroyRef, PLATFORM_ID, Inject, afterNextRender, effect, inject, signal } from '@angular/core';
import { CommonModule, DOCUMENT, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { GUIDE_OPTIONS, RATIO_OPTIONS } from '../../common/constant';
import { FontSelection, GuideStyle } from '../../common/models/item';
import { AccountService } from '../../services/account.service';

const PANEL_MARGIN = 12;
const MIN_PANEL_WIDTH = 280;

@Component({
  selector: 'app-poem-grid',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './poem-grid.html',
  styleUrl: './poem-grid.css',
})
export class PoemGrid implements OnInit, OnChanges, AfterViewInit {
  /** 各格要顯示的字形，索引即格子順序（由右至左、由上至下） */
  @Input() fonts: (FontSelection | null)[] = [];

  @ViewChild('gridContainer', { static: true }) gridContainer!: ElementRef;
  @ViewChild('poemSidebar', { static: false }) poemSidebar!: ElementRef;
  @ViewChild('resizeHandle', { static: false }) resizeHandle!: ElementRef;

  /** 超出格子數量、放不下的字數 */
  overflowCount = 0;

  readonly isCollapsed = signal(true);
  readonly panelWidth = signal(340); // 預設寬度，可完整顯示預設的 4 列
  readonly isResizing = signal(false);

  // 初始值取自「帳號設定」的集字格預設值，之後在面板上的調整不會改到預設值
  private readonly defaults = inject(AccountService).gridDefaults();
  columnsCount: number = this.defaults.columns;
  rowsCount: number = this.defaults.rows;
  emptyRowsCount: number = this.defaults.emptyRows;
  guideStyle: GuideStyle = this.defaults.guide;
  cellRatio: number = this.defaults.ratio;

  readonly guideOptions = GUIDE_OPTIONS;
  readonly ratioOptions = RATIO_OPTIONS;

  // 拖拽相關變量
  private startX: number = 0;
  private startWidth: number = 0;
  private isBrowser: boolean = false;
  private currentScale: number = 1;
  private minScale: number = 0.5;
  private maxScale: number = 3;

  constructor(
    private renderer: Renderer2,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);

    // 展開時以 --dock-width 告知版面（main.css、chat.css）讓出右側空間
    const body = inject(DOCUMENT).body;
    effect(() => {
      const width = this.isCollapsed() ? 0 : this.panelWidth() + PANEL_MARGIN;
      body.style.setProperty('--dock-width', `${width}px`);
    });
    inject(DestroyRef).onDestroy(() => body.style.removeProperty('--dock-width'));

    // 寬螢幕預設展開，窄螢幕展開會蓋住內容，故維持收合
    afterNextRender(() => {
      if (window.innerWidth > 1100) this.isCollapsed.set(false);
    });
  }

  ngOnInit(): void {
    // Ensure emptyRowsCount doesn't exceed rowsCount on initialization
    this.validateEmptyRows();
    // Initialize grid with default values
    this.generateGrid(this.columnsCount, this.rowsCount, this.emptyRowsCount);
  }

  ngOnChanges(): void {
    this.renderFonts();
  }

  ngAfterViewInit(): void {
    if (this.isBrowser) {
      // 使用更長的延遲以確保DOM完全加載
      setTimeout(() => {
        this.setupResizeHandle();
        this.setupZoom(); // 新增縮放功能設置
      }, 100);
    }
  }

  // 設置拖拽功能
  setupResizeHandle(): void {
    if (!this.isBrowser) {
      return;
    }
    if (!this.poemSidebar || !this.poemSidebar.nativeElement) {
      return;
    }
    if (!this.resizeHandle || !this.resizeHandle.nativeElement) {
      return;
    }
    const resizeHandleElement = this.resizeHandle.nativeElement;
    const sidebarElement = this.poemSidebar.nativeElement;

    // 開始拖拽
    this.renderer.listen(resizeHandleElement, 'mousedown', (e: MouseEvent) => {
      this.isResizing.set(true);
      this.startX = e.clientX;
      this.startWidth = sidebarElement.offsetWidth;

      const mouseMoveHandler = (moveEvent: MouseEvent) => {
        // 計算新的寬度 (從右向左減少)，最大為視窗的 80%
        const newWidth = this.startWidth - (moveEvent.clientX - this.startX);
        this.panelWidth.set(Math.max(MIN_PANEL_WIDTH, Math.min(newWidth, window.innerWidth * 0.8)));
      };

      const mouseUpHandler = () => {
        this.isResizing.set(false);
        document.removeEventListener('mousemove', mouseMoveHandler);
        document.removeEventListener('mouseup', mouseUpHandler);
      };

      document.addEventListener('mousemove', mouseMoveHandler);
      document.addEventListener('mouseup', mouseUpHandler);

      e.preventDefault();
    });
  }

  // Add a method to ensure emptyRowsCount never exceeds rowsCount
  private validateEmptyRows(): void {
    this.emptyRowsCount = Math.min(this.emptyRowsCount, this.rowsCount);
  }

  // 切換側邊欄
  toggleSidebar(): void {
    this.isCollapsed.update((collapsed) => !collapsed);
  }

  onGenerateClick(): void {
    // Validate before generating
    this.validateEmptyRows();
    this.generateGrid(this.columnsCount, this.rowsCount, this.emptyRowsCount);
  }

  // 可填字的格子，依書寫順序（由右至左、由上至下）
  private cells: HTMLElement[] = [];

  generateGrid(columns: number, rows: number, emptyRows: number): void {
    // Clear existing grid
    const gridElement = this.gridContainer.nativeElement;
    while (gridElement.firstChild) {
      this.renderer.removeChild(gridElement, gridElement.firstChild);
    }

    this.cells = [];

    // Create cells（第一個 column 是最右列，故 cells 的順序即書寫順序）
    for (let col = 1; col <= columns; col++) {
      const column = this.renderer.createElement('div');
      this.renderer.addClass(column, 'column');

      // Special handling for the leftmost column
      if (col === columns) {
        // Add the non-empty cells at the top
        const filledRows = rows - emptyRows;
        for (let row = 0; row < filledRows; row++) {
          const cell = this.renderer.createElement('div');
          this.renderer.addClass(cell, 'grid-item');
          this.renderer.appendChild(column, cell);
          this.cells.push(cell);
        }
        // Only add empty container if emptyRows > 0
        if (emptyRows > 0) {
          // Add a single container for the empty area
          const emptyContainer = this.renderer.createElement('div');
          this.renderer.addClass(emptyContainer, 'empty-container');
          // 高度由 CSS 依空白行數與格子比例計算
          this.renderer.setStyle(emptyContainer, '--empty-rows', emptyRows, RendererStyleFlags2.DashCase);
          this.renderer.appendChild(column, emptyContainer);
        }
      } else {
        // Regular columns with all cells
        for (let row = 0; row < rows; row++) {
          const cell = this.renderer.createElement('div');
          this.renderer.addClass(cell, 'grid-item');
          this.renderer.appendChild(column, cell);
          this.cells.push(cell);
        }
      }
      // Prepend each new column (add it to the beginning of the grid)
      this.renderer.insertBefore(gridElement, column, gridElement.firstChild);
    }
    // 重建格線後把已選的字填回去
    this.renderFonts();
  }

  increaseValue(field: string): void {
    switch (field) {
      case 'columns':
        if (this.columnsCount < 12) this.columnsCount++;
        break;
      case 'rows':
        if (this.rowsCount < 50) {
          this.rowsCount++;
          // When rows increase, empty rows can remain the same
        }
        break;
      case 'emptyRows':
        if (this.emptyRowsCount < this.rowsCount && this.emptyRowsCount < 50) {
          this.emptyRowsCount++;
        }
        break;
    }
  }

  decreaseValue(field: string): void {
    switch (field) {
      case 'columns':
        if (this.columnsCount > 1) this.columnsCount--;
        break;
      case 'rows':
        if (this.rowsCount > 1) {
          this.rowsCount--;
          // When decreasing rows, ensure emptyRows doesn't exceed the new rowsCount
          this.validateEmptyRows();
        }
        break;
      case 'emptyRows':
        if (this.emptyRowsCount > 0) this.emptyRowsCount--;
        break;
    }
  }

  // 讓每一格的內容與 fonts 一致；內容沒變的格子不動，避免重播動畫
  private renderFonts(): void {
    this.overflowCount = Math.max(0, this.fonts.length - this.cells.length);

    this.cells.forEach((cell, index) => {
      const font = this.fonts[index];
      const current = cell.firstElementChild;
      if ((current?.getAttribute('src') ?? null) === (font?.imageUrl ?? null)) return;

      if (current) {
        this.renderer.removeChild(cell, current);
      }
      if (font) {
        const img = this.renderer.createElement('img');
        this.renderer.setAttribute(img, 'src', font.imageUrl);
        this.renderer.setAttribute(img, 'alt', `${font.character} ${font.fontName}`);
        this.renderer.addClass(img, 'grid-font-image');
        this.renderer.appendChild(cell, img);
      }
    });
  }

  // 設置縮放功能
  private setupZoom(): void {
    if (!this.isBrowser || !this.poemSidebar) {
      return;
    }

    const gridElement = this.poemSidebar.nativeElement;

    this.renderer.listen(gridElement, 'wheel', (event: WheelEvent) => {
      // 只有在按下 Ctrl 鍵時才觸發縮放
      if (event.ctrlKey) {
        event.preventDefault(); // 阻止瀏覽器默認的縮放行為

        // 確定縮放方向 (向上滾動是放大，向下滾動是縮小)
        const delta = event.deltaY || event.detail;
        const zoomFactor = delta > 0 ? 0.9 : 1.1; // 縮放比例因子

        // 計算新的縮放比例
        let newScale = this.currentScale * zoomFactor;

        // 限制縮放範圍
        newScale = Math.max(this.minScale, Math.min(this.maxScale, newScale));

        // 應用縮放
        this.applyZoom(newScale);

        // 更新當前縮放比例
        this.currentScale = newScale;
      }
    });
  }

  // 應用縮放到網格；放大後超出的部分由外層 .grid-scroll 捲動
  private applyZoom(scale: number): void {
    this.renderer.setStyle(this.gridContainer.nativeElement, 'transform', `scale(${scale})`);
  }
}
