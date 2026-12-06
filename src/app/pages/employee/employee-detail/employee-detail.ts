import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Popover } from 'primeng/popover';
import { Tooltip } from 'primeng/tooltip';
import { BackofficeButton, BackofficeConfirmDialog } from '../../../shared/components';
import { RupiahPipe } from '../../../shared/pipes/rupiah.pipe';
import { LanguageStore } from '../../../shared/services';
import { EMPLOYEE_PROPERTIES } from '../employee-properties';
import { type EmployeeStatus, EmployeeStore } from '../service';

@Component({
  selector: 'employee-detail',
  imports: [Popover, Tooltip, BackofficeButton, BackofficeConfirmDialog, RupiahPipe],
  templateUrl: './employee-detail.html',
  styleUrl: './employee-detail.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly languageStore = inject(LanguageStore);
  readonly employeeStore = inject(EmployeeStore);

  private readonly mobileMenuPopover = viewChild<Popover>('mobileMenuPopover');

  protected readonly copy = computed(() => EMPLOYEE_PROPERTIES.dict[this.languageStore.language()]);
  protected readonly deleteDialogVisible = signal(false);

  readonly employeeId = signal(this.route.snapshot.paramMap.get('id') ?? '');
  readonly employee = computed(() => this.employeeStore.getById(this.employeeId()) ?? null);

  readonly hasModified = computed(() => {
    const current = this.employee();
    return Boolean(current?.modifiedBy && current?.modifiedAt);
  });

  protected readonly formattedBirthDate = computed(() => {
    const current = this.employee();
    if (!current?.birthDate) {
      return '-';
    }

    const locale = this.languageStore.isIndonesian() ? 'id-ID' : 'en-GB';
    return new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(new Date(current.birthDate));
  });

  protected readonly formattedCreatedAt = computed(() =>
    this.formatDateTime(this.employee()?.createdAt ?? null),
  );

  protected readonly formattedModifiedAt = computed(() =>
    this.formatDateTime(this.employee()?.modifiedAt ?? null),
  );

  constructor() {
    if (!this.employee()) {
      void this.router.navigateByUrl('/employees');
    }
  }

  goBack(): void {
    void this.router.navigate(['/employees']);
  }

  goToEdit(): void {
    const current = this.employee();
    if (!current) {
      return;
    }

    this.mobileMenuPopover()?.hide();
    this.employeeStore.setEditOrigin('detail');
    void this.router.navigate(['/employees', current.id, 'edit']);
  }

  requestDelete(): void {
    this.mobileMenuPopover()?.hide();
    this.deleteDialogVisible.set(true);
  }

  confirmDelete(): void {
    const current = this.employee();
    if (current) {
      this.employeeStore.deleteEmployee(current.id);
    }
    void this.router.navigate(['/employees']);
  }

  openMobileMenu(event: Event): void {
    this.mobileMenuPopover()?.toggle(event);
  }

  statusLabel(status: EmployeeStatus): string {
    return status === 'active' ? this.copy().active : this.copy().inactive;
  }

  private formatDateTime(iso: string | null): string {
    if (!iso) {
      return '';
    }

    const locale = this.languageStore.isIndonesian() ? 'id-ID' : 'en-GB';
    return new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(iso));
  }
}
