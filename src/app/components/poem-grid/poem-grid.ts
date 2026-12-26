import { Component, DestroyRef, DOCUMENT, ElementRef, afterNextRender, computed, effect, inject, input, model, output, signal, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { PAPER_OPTIONS, SEALS } from '../../common/constant';
import { FontSelection, GridSettings, MemberItem, PaperKind, SealKind } from '../../common/models/item';
import { PaperLayout, hasSignature, placeSeals, placeSignature } from '../../common/paper';
import { GridOptions } from '../grid-options/grid-options';
import { Paper } from '../paper/paper';
import { Segmented } from '../segmented/segmented';

const PANEL_MARGIN = 12;
const MIN_PANEL_WIDTH = 260;
const ZOOM_LIMITS = [0.5, 4] as const;

/** 整張縮到放得下，但每格不小於 18px、不大於 96px（座標一格為 60） */
const FIT_LIMITS = [0.3, 1.6] as const;

/**
 * 集字格與春聯。寬螢幕停靠在右側；窄螢幕平時只佔底部一條，不擋住字形，點開才是整頁。
 */
@Component({
  selector: 'app-poem-grid',
  imports: [RouterLink, MatIconModule, GridOptions, Paper, Segmented],
  templateUrl: './poem-grid.html',
  styleUrl: './poem-grid.css',
  host: { '(document:keydown.escape)': 'closeOnNarrow()' },
})
export class PoemGrid {
  /** 各格要顯示的字形，索引即書寫順序 */
  readonly fonts = input<(FontSelection | null)[]>([]);
  /** 落款選到的字形；沒有開啟落款時不顯示 */
  readonly signature = input<(FontSelection | null)[]>([]);
  /** 落款每一行的字數 */
  readonly signatureLengths = input<number[]>([]);
  readonly layout = input.required<PaperLayout>();
  readonly settings = model.required<GridSettings>();

  /** 登入中的帳號，用它的印章；沒有登入時為 null */
  readonly member = input<MemberItem | null>(null);

  /** 要輸入落款的文字 */
  readonly signatureEdit = output();

  protected readonly paperOptions = PAPER_OPTIONS;
  protected readonly title = computed(() => PAPER_OPTIONS.find(({ value }) => value === this.settings().paper)!.label);

  protected readonly router = inject(Router);

  readonly isOpen = signal(false);
  protected readonly showOptions = signal(false);

  protected readonly showsSignature = computed(() => hasSignature(this.settings()));
  protected readonly filled = computed(() =>
    [...this.fonts(), ...(this.showsSignature() ? this.signature() : [])].filter((font) => font !== null),
  );
  protected readonly capacity = computed(() => this.layout().cells.length + this.layout().signature.flat().length);
  /** 放不下的字數 */
  readonly overflowCount = computed(() => Math.max(0, this.fonts().length - this.layout().cells.length));
  protected readonly signatureCells = computed(() => placeSignature(this.layout(), this.signatureLengths()));
  /** 落款放不下時的說明，每一行各自計算 */
  protected readonly signatureOverflows = computed(() => {
    const { signature } = this.layout();
    const counts = this.signatureLengths().map((length, line) => Math.max(0, length - (signature[line]?.length ?? 0)));
    const isSingle = counts.length === 1;
    return counts.flatMap((count, line) => {
      if (count === 0) return [];
      const name = isSingle ? '落款' : line === 0 ? '落款第一行' : '落款第二行';
      const advice = isSingle ? '請增加空白行或改成二行' : line === 0 ? '請移到第二行或增加空白行' : '請增加空白行';
      return [`${name}還有 ${count} 個字放不下，${advice}。`];
    });
  });

  private readonly availableSeals = computed<SealKind[]>(() => {
    const images = this.member()?.seals;
    return images ? SEALS.map(({ kind }) => kind).filter((kind) => images[kind]) : [];
  });
  protected readonly seals = computed(() =>
    placeSeals(this.settings(), this.layout(), this.availableSeals(), this.signatureLengths()),
  );
  /** 落款後面放不下的印章 */
  protected readonly sealOverflow = computed(() => {
    if (!this.showsSignature() || !this.settings().seals || this.signatureOverflows().length > 0) return false;
    const placed = this.seals().map(({ kind }) => kind);
    return (['studio', 'name'] as const).some((kind) => this.availableSeals().includes(kind) && !placed.includes(kind));
  });
  /** 開著印章卻還沒有圖片時，提示去登入或上傳 */
  protected readonly needsSeals = computed(() => this.settings().paper === 'grid' && this.settings().seals && this.availableSeals().length === 0);

  protected readonly panelWidth = signal(312);
  protected readonly isResizing = signal(false);

  private readonly desk = viewChild.required<ElementRef<HTMLElement>>('desk');
  private readonly bar = viewChild<ElementRef<HTMLElement>>('bar');
  private readonly closeButton = viewChild.required<ElementRef<HTMLElement>>('closeButton');
  private readonly deskSize = signal({ width: 0, height: 0 });
  protected readonly zoom = signal(1);
  protected readonly paperWidth = computed(() => {
    const { width, height } = this.layout();
    const desk = this.deskSize();
    const fit = Math.min(desk.width / width, desk.height / height);
    return width * Math.max(FIT_LIMITS[0], Math.min(FIT_LIMITS[1], fit)) * this.zoom();
  });

  constructor() {
    // 展開時以 --dock-width 告知版面（main.css、chat.css）讓出右側空間
    const body = inject(DOCUMENT).body;
    const destroyRef = inject(DestroyRef);
    effect(() => {
      const width = this.isOpen() ? this.panelWidth() + PANEL_MARGIN : 0;
      body.style.setProperty('--dock-width', `${width}px`);
    });
    destroyRef.onDestroy(() => body.style.removeProperty('--dock-width'));

    afterNextRender(() => {
      if (isWide()) this.isOpen.set(true);

      const observer = new ResizeObserver(([{ contentRect }]) =>
        this.deskSize.set({ width: contentRect.width, height: contentRect.height }),
      );
      observer.observe(this.desk().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  open(): void {
    this.isOpen.set(true);
    setTimeout(() => this.closeButton().nativeElement.focus());
  }

  close(): void {
    this.isOpen.set(false);
    setTimeout(() => this.bar()?.nativeElement.focus());
  }

  protected closeOnNarrow(): void {
    if (this.isOpen() && !isWide()) this.close();
  }

  protected editSignature(): void {
    this.closeOnNarrow();
    this.signatureEdit.emit();
  }

  protected changePaper(paper: PaperKind): void {
    this.settings.update((settings) => ({ ...settings, paper }));
    this.zoom.set(1);
    this.showOptions.set(true);
  }

  protected zoomBy(factor: number): void {
    this.zoom.update((zoom) => Math.max(ZOOM_LIMITS[0], Math.min(ZOOM_LIMITS[1], zoom * factor)));
  }

  protected onWheel(event: WheelEvent): void {
    if (!event.ctrlKey) return;
    event.preventDefault(); // 不要連整個網頁一起縮放
    this.zoomBy(event.deltaY > 0 ? 0.9 : 1.1);
  }

  protected resize(event: PointerEvent): void {
    if (!this.isResizing()) return;
    const width = window.innerWidth - PANEL_MARGIN - event.clientX;
    this.panelWidth.set(Math.max(MIN_PANEL_WIDTH, Math.min(width, window.innerWidth * 0.6)));
  }
}

/** 與 poem-grid.css、main.css 的斷點一致 */
const isWide = () => window.innerWidth > 1100;
