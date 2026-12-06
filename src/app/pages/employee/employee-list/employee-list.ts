import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Drawer } from 'primeng/drawer';
import { Popover } from 'primeng/popover';
import { Scroller } from 'primeng/scroller';
import { Select } from 'primeng/select';
import { Tooltip } from 'primeng/tooltip';
import {
  BackofficeButton,
  BackofficeConfirmDialog,
  BackofficePagination,
  BackofficeSearchbar,
  BackofficeTable,
  BackofficeTableCellDirective,
  BackofficeTableFilterDirective,
  type BackofficeTableColumn,
} from '../../../shared/components';
import { LanguageStore } from '../../../shared/services';
import { EMPLOYEE_PROPERTIES } from '../employee-properties';
import {
  EMPLOYEE_GROUPS,
  type Employee,
  type EmployeeSortDirection,
  type EmployeeSortField,
  type EmployeeStatus,
  EmployeeStore,
} from '../service';

@Component({
  selector: 'employee-list',
  imports: [
    FormsModule,
    Drawer,
    Popover,
    Scroller,
    Select,
    Tooltip,
    BackofficeButton,
    BackofficeConfirmDialog,
    BackofficePagination,
    BackofficeSearchbar,
    BackofficeTable,
    BackofficeTableCellDirective,
    BackofficeTableFilterDirective,
  ],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeList {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly languageStore = inject(LanguageStore);
  readonly employeeStore = inject(EmployeeStore);

  private readonly mobileScroller = viewChild<Scroller>('mobileScroller');
  private readonly cardActionPopover = viewChild<Popover>('cardActionPopover');
  private mobileLoadTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly copy = computed(() => EMPLOYEE_PROPERTIES.dict[this.languageStore.language()]);

  protected readonly deleteDialogVisible = signal(false);
  protected readonly pendingDeleteEmployee = signal<Employee | null>(null);
  protected readonly activeCardEmployee = signal<Employee | null>(null);

  protected readonly mobileFilterOpen = signal(false);
  protected readonly mobileScrolled = signal(false);
  protected readonly mobileLoadedCount = signal(10);
  protected readonly mobileLoadingMore = signal(false);

  protected readonly draftGroup = signal<string | null>(null);
  protected readonly draftStatus = signal<EmployeeStatus | null>(null);
  protected readonly draftSortField = signal<EmployeeSortField | null>(null);
  protected readonly draftSortDirection = signal<Exclude<EmployeeSortDirection, null>>('asc');

  protected readonly groupOptions = computed(() =>
    EMPLOYEE_GROUPS.map((group) => ({ label: group, value: group })),
  );

  protected readonly statusOptions = computed(() => [
    { label: this.copy().active, value: 'active' as EmployeeStatus },
    { label: this.copy().inactive, value: 'inactive' as EmployeeStatus },
  ]);

  protected readonly sortFieldOptions = computed(() => {
    const cols = this.copy().columns;
    return [
      { label: cols.username, value: 'username' as EmployeeSortField },
      { label: cols.firstName, value: 'firstName' as EmployeeSortField },
      { label: cols.lastName, value: 'lastName' as EmployeeSortField },
      { label: cols.email, value: 'email' as EmployeeSortField },
      { label: cols.group, value: 'group' as EmployeeSortField },
      { label: cols.status, value: 'status' as EmployeeSortField },
    ];
  });

  protected readonly sortDirectionOptions = computed(() => [
    { label: this.copy().ascending, value: 'asc' as const },
    { label: this.copy().descending, value: 'desc' as const },
  ]);

  protected readonly columns = computed<readonly BackofficeTableColumn[]>(() => {
    const cols = this.copy().columns;
    return [
      { field: 'username', header: cols.username, sortable: true, width: '9rem' },
      { field: 'firstName', header: cols.firstName, sortable: true },
      { field: 'lastName', header: cols.lastName, sortable: true },
      { field: 'email', header: cols.email, sortable: true },
      {
        field: 'group',
        header: cols.group,
        sortable: true,
        filterable: true,
        filterActive: this.employeeStore.groupFilter() !== null,
      },
      {
        field: 'status',
        header: cols.status,
        sortable: true,
        filterable: true,
        filterActive: this.employeeStore.statusFilter() !== null,
        width: '8.5rem',
      },
      { field: 'action', header: cols.action, align: 'center', width: '9.5rem' },
    ];
  });

  protected readonly tableRows = computed(
    () => this.employeeStore.paginatedEmployees() as unknown as readonly Record<string, unknown>[],
  );

  protected readonly mobileItems = computed(() =>
    this.employeeStore.filteredEmployees().slice(0, this.mobileLoadedCount()),
  );

  protected readonly hasMoreMobileItems = computed(
    () => this.mobileLoadedCount() < this.employeeStore.filteredEmployees().length,
  );

  constructor() {
    effect(() => {
      this.employeeStore.searchQuery();
      this.employeeStore.groupFilter();
      this.employeeStore.statusFilter();
      this.employeeStore.sortField();
      this.employeeStore.sortDirection();
      this.clearMobileLoadTimer();
      this.mobileLoadingMore.set(false);
      this.mobileLoadedCount.set(10);
    });

    this.destroyRef.onDestroy(() => {
      this.clearMobileLoadTimer();
    });
  }

  onSearch(query: string): void {
    this.employeeStore.setSearchQuery(query);
  }

  onSortChange(field: string): void {
    this.employeeStore.toggleSort(field as EmployeeSortField);
  }

  onDesktopGroupFilter(group: string | null, close: () => void): void {
    this.employeeStore.setGroupFilter(group);
    close();
  }

  onDesktopStatusFilter(status: EmployeeStatus | null, close: () => void): void {
    this.employeeStore.setStatusFilter(status);
    close();
  }

  onPageChange(page: number): void {
    this.employeeStore.setPage(page);
  }

  onPageSizeChange(size: number): void {
    this.employeeStore.setPageSize(size);
  }

  goToAdd(): void {
    void this.router.navigate(['/employees/add']);
  }

  goToDetail(employee: Employee): void {
    void this.router.navigate(['/employees', employee.id]);
  }

  goToEdit(employee: Employee): void {
    this.cardActionPopover()?.hide();
    this.employeeStore.setEditOrigin('list');
    void this.router.navigate(['/employees', employee.id, 'edit']);
  }

  requestDelete(employee: Employee): void {
    this.cardActionPopover()?.hide();
    this.pendingDeleteEmployee.set(employee);
    this.deleteDialogVisible.set(true);
  }

  confirmDelete(): void {
    const target = this.pendingDeleteEmployee();
    if (target) {
      this.employeeStore.deleteEmployee(target.id);
    }
    this.pendingDeleteEmployee.set(null);
  }

  cancelDelete(): void {
    this.pendingDeleteEmployee.set(null);
  }

  openCardMenu(event: Event, employee: Employee): void {
    event.stopPropagation();
    this.activeCardEmployee.set(employee);
    this.cardActionPopover()?.toggle(event);
  }

  openMobileFilters(): void {
    this.draftGroup.set(this.employeeStore.groupFilter());
    this.draftStatus.set(this.employeeStore.statusFilter());
    this.draftSortField.set(this.employeeStore.sortField());
    this.draftSortDirection.set(this.employeeStore.sortDirection() ?? 'asc');
    this.mobileFilterOpen.set(true);
  }

  onDraftGroupChange(group: string | null): void {
    this.draftGroup.set(group);
    if (group !== null && this.draftSortField() === 'group') {
      this.draftSortField.set(null);
    }
  }

  onDraftStatusChange(status: EmployeeStatus | null): void {
    this.draftStatus.set(status);
    if (status !== null && this.draftSortField() === 'status') {
      this.draftSortField.set(null);
    }
  }

  applyMobileFilters(): void {
    this.employeeStore.applyMobileFilters({
      groupFilter: this.draftGroup(),
      statusFilter: this.draftStatus(),
      sortField: this.draftSortField(),
      sortDirection: this.draftSortField() ? this.draftSortDirection() : null,
    });
    this.mobileFilterOpen.set(false);
  }

  resetMobileFilters(): void {
    this.draftGroup.set(null);
    this.draftStatus.set(null);
    this.draftSortField.set(null);
    this.draftSortDirection.set('asc');
    this.employeeStore.resetFilters();
    this.mobileFilterOpen.set(false);
  }

  cancelMobileFilters(): void {
    this.mobileFilterOpen.set(false);
  }

  onMobileScroll(event: { originalEvent?: Event }): void {
    const target = event.originalEvent?.target as HTMLElement | null;
    if (!target) {
      return;
    }

    this.mobileScrolled.set(target.scrollTop > 40);

    const remaining = target.scrollHeight - target.scrollTop - target.clientHeight;
    if (remaining <= 160) {
      this.loadMoreMobileItems();
    }
  }

  onMobileScrollIndexChange(event: { last: number }): void {
    if (event.last >= this.mobileLoadedCount() - 2) {
      this.loadMoreMobileItems();
    }
  }

  loadMoreMobileItems(): void {
    if (!this.hasMoreMobileItems() || this.mobileLoadingMore()) {
      return;
    }

    this.mobileLoadingMore.set(true);
    this.clearMobileLoadTimer();
    this.mobileLoadTimer = setTimeout(() => {
      this.mobileLoadedCount.update((count) => count + 10);
      this.mobileLoadingMore.set(false);
      this.mobileLoadTimer = null;
    }, 450);
  }

  private clearMobileLoadTimer(): void {
    if (this.mobileLoadTimer !== null) {
      clearTimeout(this.mobileLoadTimer);
      this.mobileLoadTimer = null;
    }
  }

  scrollMobileToTop(): void {
    this.mobileScroller()?.scrollToIndex(0, 'smooth');
    this.mobileScrolled.set(false);
  }

  statusLabel(status: EmployeeStatus): string {
    return status === 'active' ? this.copy().active : this.copy().inactive;
  }
}
