import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Tooltip } from 'primeng/tooltip';
import { LanguageStore } from '../../../shared/services';
import { EMPLOYEE_GROUPS, EmployeeStore } from '../../employee/service';
import { HOME_PROPERTIES } from '../home-properties';

@Component({
  selector: 'employee-group-widget',
  imports: [Tooltip],
  templateUrl: './employee-group-widget.html',
  styleUrl: './employee-group-widget.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeGroupWidget {
  private readonly router = inject(Router);
  private readonly languageStore = inject(LanguageStore);
  private readonly employeeStore = inject(EmployeeStore);

  protected readonly groupsExpanded = signal(false);
  protected readonly copy = computed(() => HOME_PROPERTIES.dict[this.languageStore.language()]);

  protected readonly groupStats = computed(() => {
    const employees = this.employeeStore.employees();
    const counts = new Map<string, number>();

    for (const group of EMPLOYEE_GROUPS) {
      counts.set(group, 0);
    }

    for (const emp of employees) {
      counts.set(emp.group, (counts.get(emp.group) ?? 0) + 1);
    }

    const list = Array.from(counts.entries())
      .map(([group, count]) => ({ group, count }))
      .sort((a, b) => b.count - a.count || a.group.localeCompare(b.group));

    const maxCount = Math.max(1, ...list.map((item) => item.count));
    return list.map((item) => ({
      ...item,
      widthPercent: Math.round((item.count / maxCount) * 100),
    }));
  });

  protected readonly visibleGroupStats = computed(() =>
    this.groupsExpanded() ? this.groupStats() : this.groupStats().slice(0, 5),
  );

  goToGroup(group: string): void {
    this.employeeStore.filterFromDashboard({ groupFilter: group });
    void this.router.navigateByUrl('/employees');
  }

  toggleGroupsExpanded(): void {
    this.groupsExpanded.update((expanded) => !expanded);
  }
}
