import { ChangeDetectionStrategy, Component, computed, effect, inject, input, model, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Select } from 'primeng/select';
import { Tooltip } from 'primeng/tooltip';
import { LanguageStore } from '../../services';

@Component({
  selector: 'backoffice-pagination',
  imports: [FormsModule, Select, Tooltip],
  templateUrl: './backoffice-pagination.html',
  styleUrl: './backoffice-pagination.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BackofficePagination {
  private readonly languageStore = inject(LanguageStore);

  readonly totalData = input(0);
  readonly pageSizeOptions = input<readonly number[]>([10, 20, 50, 100]);
  readonly pageSize = model(10);
  readonly currentPage = model(1);

  protected readonly pageInput = signal('1');

  protected readonly totalPage = computed(() => {
    const size = Math.max(1, this.pageSize());
    const total = Math.max(0, this.totalData());
    return Math.max(1, Math.ceil(total / size));
  });

  protected readonly sizeSelectOptions = computed(() =>
    this.pageSizeOptions().map((size) => ({ label: String(size), value: size })),
  );

  protected readonly isFirstPage = computed(() => this.currentPage() <= 1);
  protected readonly isLastPage = computed(() => this.currentPage() >= this.totalPage());

  protected readonly labels = computed(() =>
    this.languageStore.isIndonesian()
      ? {
          page: 'Halaman',
          of: 'dari',
          totalData: 'Total Data',
          firstPage: 'Halaman Pertama',
          prevPage: 'Halaman Sebelumnya',
          nextPage: 'Halaman Berikutnya',
          lastPage: 'Halaman Terakhir',
          rowsPerPage: 'Data per halaman',
        }
      : {
          page: 'Page',
          of: 'of',
          totalData: 'Total Data',
          firstPage: 'First Page',
          prevPage: 'Previous Page',
          nextPage: 'Next Page',
          lastPage: 'Last Page',
          rowsPerPage: 'Rows per page',
        },
  );

  constructor() {
    effect(() => {
      this.pageInput.set(String(this.currentPage()));
    });
  }

  onPageSizeChange(nextSize: number): void {
    const parsed = Number(nextSize);
    if (!Number.isNaN(parsed) && parsed > 0) {
      this.pageSize.set(parsed);
      this.currentPage.set(1);
    }
  }

  onPageInputChange(raw: string): void {
    this.pageInput.set(raw);
  }

  commitPageInput(): void {
    const parsed = Number(this.pageInput().trim());
    const maxPage = this.totalPage();
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > maxPage) {
      this.pageInput.set(String(this.currentPage()));
      return;
    }

    this.currentPage.set(parsed);
  }

  goFirstPage(): void {
    if (!this.isFirstPage()) {
      this.currentPage.set(1);
    }
  }

  goPrevPage(): void {
    if (!this.isFirstPage()) {
      this.currentPage.set(this.currentPage() - 1);
    }
  }

  goNextPage(): void {
    if (!this.isLastPage()) {
      this.currentPage.set(this.currentPage() + 1);
    }
  }

  goLastPage(): void {
    if (!this.isLastPage()) {
      this.currentPage.set(this.totalPage());
    }
  }
}
