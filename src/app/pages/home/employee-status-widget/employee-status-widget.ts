import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { LanguageStore } from '../../../shared/services';
import { EmployeeStore, type EmployeeStatus } from '../../employee/service';
import { HOME_PROPERTIES } from '../home-properties';

const DONUT_CIRCUMFERENCE = 2 * Math.PI * 46;

@Component({
  selector: 'employee-status-widget',
  templateUrl: './employee-status-widget.html',
  styleUrl: './employee-status-widget.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeStatusWidget {
  private readonly router = inject(Router);
  private readonly languageStore = inject(LanguageStore);
  private readonly employeeStore = inject(EmployeeStore);

  protected readonly copy = computed(() => HOME_PROPERTIES.dict[this.languageStore.language()]);
  protected readonly donutCircumference = DONUT_CIRCUMFERENCE;

  protected readonly totalCount = computed(() => this.employeeStore.employees().length);

  protected readonly activeCount = computed(
    () => this.employeeStore.employees().filter((emp) => emp.status === 'active').length,
  );

  protected readonly inactiveCount = computed(
    () => this.totalCount() - this.activeCount(),
  );

  protected readonly activePercent = computed(() => {
    const total = this.totalCount();
    return total > 0 ? Math.round((this.activeCount() / total) * 100) : 0;
  });

  protected readonly inactivePercent = computed(() =>
    this.totalCount() > 0 ? 100 - this.activePercent() : 0,
  );

  protected readonly activeArcLength = computed(() => {
    const total = this.totalCount();
    return total > 0 ? (this.activeCount() / total) * DONUT_CIRCUMFERENCE : 0;
  });

  goToStatus(status: EmployeeStatus): void {
    this.employeeStore.filterFromDashboard({ statusFilter: status });
    void this.router.navigateByUrl('/employees');
  }
}
