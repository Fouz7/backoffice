import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  type ElementRef,
  afterRenderEffect,
  computed,
  contentChildren,
  Directive,
  inject,
  input,
  output,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { Popover } from 'primeng/popover';
import { TableModule } from 'primeng/table';
import { Tooltip } from 'primeng/tooltip';

export type TableSortDirection = 'asc' | 'desc' | null;

export interface BackofficeTableColumn {
  readonly field: string;
  readonly header: string;
  readonly sortable?: boolean;
  readonly filterable?: boolean;
  readonly filterActive?: boolean;
  readonly width?: string;
  readonly align?: 'left' | 'center' | 'right';
}

@Directive({
  selector: '[backofficeTableCell]',
})
export class BackofficeTableCellDirective {
  readonly field = input.required<string>({ alias: 'backofficeTableCell' });
  readonly templateRef = inject(TemplateRef<unknown>);
}

@Directive({
  selector: '[backofficeTableFilter]',
})
export class BackofficeTableFilterDirective {
  readonly field = input.required<string>({ alias: 'backofficeTableFilter' });
  readonly templateRef = inject(TemplateRef<unknown>);
}

@Component({
  selector: 'backoffice-table',
  imports: [NgTemplateOutlet, TableModule, Popover, Tooltip],
  templateUrl: './backoffice-table.html',
  styleUrl: './backoffice-table.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BackofficeTable<T extends Record<string, unknown> = Record<string, unknown>> {
  private readonly destroyRef = inject(DestroyRef);
  private readonly tableCard = viewChild<ElementRef<HTMLElement>>('tableCard');

  readonly data = input<readonly T[]>([]);
  readonly columns = input.required<readonly BackofficeTableColumn[]>();
  readonly sortField = input<string | null>(null);
  readonly sortDirection = input<TableSortDirection>(null);
  readonly scrollHeight = input('calc(100dvh - 13.75rem)');
  readonly emptyMessage = input('No data');
  readonly filterTooltip = input('Filter');
  readonly sortTooltip = input('Sort');

  readonly sortChange = output<string>();

  private readonly cellTemplates = contentChildren(BackofficeTableCellDirective);
  private readonly filterTemplates = contentChildren(BackofficeTableFilterDirective);

  protected readonly mutableData = computed(() => [...this.data()]);
  protected readonly thumbVisible = signal(false);
  protected readonly thumbTop = signal(10);
  protected readonly thumbHeight = signal(40);
  protected readonly headerHeight = signal(48);

  protected readonly cellTemplateMap = computed(() => {
    const map = new Map<string, TemplateRef<unknown>>();
    for (const item of this.cellTemplates()) {
      map.set(item.field(), item.templateRef);
    }
    return map;
  });

  protected readonly filterTemplateMap = computed(() => {
    const map = new Map<string, TemplateRef<unknown>>();
    for (const item of this.filterTemplates()) {
      map.set(item.field(), item.templateRef);
    }
    return map;
  });

  constructor() {
    let scrollEl: HTMLElement | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let rafId: number | null = null;

    const measureHeader = (): void => {
      const thead = scrollEl?.querySelector('thead');
      if (thead) {
        this.headerHeight.set(Math.round(thead.getBoundingClientRect().height) || 48);
      }
    };

    const updateThumb = (): void => {
      rafId = null;
      if (!scrollEl) {
        this.thumbVisible.set(false);
        return;
      }

      const { scrollTop, scrollHeight, clientHeight } = scrollEl;
      if (scrollHeight <= clientHeight + 1) {
        this.thumbVisible.set(false);
        return;
      }

      const pad = 10;
      const trackHeight = Math.max(0, clientHeight - pad * 2);
      const height = Math.max(28, (clientHeight / scrollHeight) * trackHeight);
      const maxScroll = scrollHeight - clientHeight;
      const top = pad + (scrollTop / maxScroll) * (trackHeight - height);

      this.thumbHeight.set(height);
      this.thumbTop.set(top);
      this.thumbVisible.set(true);
    };

    const scheduleThumbUpdate = (): void => {
      if (rafId !== null) {
        return;
      }
      if (typeof requestAnimationFrame === 'function') {
        rafId = requestAnimationFrame(updateThumb);
      } else {
        updateThumb();
      }
    };

    afterRenderEffect(() => {
      this.data();
      this.columns();
      const card = this.tableCard()?.nativeElement;
      const nextScrollEl = card?.querySelector<HTMLElement>('.p-datatable-table-container') ?? null;

      if (nextScrollEl && nextScrollEl !== scrollEl) {
        scrollEl?.removeEventListener('scroll', scheduleThumbUpdate);
        resizeObserver?.disconnect();
        scrollEl = nextScrollEl;
        scrollEl.addEventListener('scroll', scheduleThumbUpdate, { passive: true });
        if (typeof ResizeObserver !== 'undefined') {
          resizeObserver = new ResizeObserver(() => {
            measureHeader();
            scheduleThumbUpdate();
          });
          resizeObserver.observe(scrollEl);
        }
      }

      measureHeader();
      updateThumb();
    });

    this.destroyRef.onDestroy(() => {
      if (rafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId);
      }
      scrollEl?.removeEventListener('scroll', scheduleThumbUpdate);
      resizeObserver?.disconnect();
    });
  }

  protected onSortClick(field: string): void {
    this.sortChange.emit(field);
  }

  protected getSortIcon(field: string): string {
    if (this.sortField() !== field || !this.sortDirection()) {
      return 'pi pi-sort-alt';
    }

    return this.sortDirection() === 'asc' ? 'pi pi-sort-amount-up-alt' : 'pi pi-sort-amount-down';
  }
}
