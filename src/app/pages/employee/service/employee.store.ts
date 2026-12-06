import { computed, inject } from '@angular/core';
import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';
import type {
  Employee,
  EmployeeEditOrigin,
  EmployeeSortDirection,
  EmployeeSortField,
  EmployeeState,
  EmployeeStatus,
  EmployeeUpsertPayload,
} from './employee.model';
import { NotificationStore, type NotificationChange } from '../../../shared/services';
import { LoginStore } from '../../login/service';
import { EmployeeService } from './employee.service';

const initialState: EmployeeState = {
  employees: [],
  searchQuery: '',
  groupFilter: null,
  statusFilter: null,
  sortField: null,
  sortDirection: null,
  currentPage: 1,
  pageSize: 10,
  editOrigin: 'list',
};

function compareEmployees(
  a: Employee,
  b: Employee,
  field: EmployeeSortField,
  direction: Exclude<EmployeeSortDirection, null>,
): number {
  const left = String(a[field]).toLowerCase();
  const right = String(b[field]).toLowerCase();
  const result = left.localeCompare(right, undefined, { numeric: true });
  return direction === 'asc' ? result : -result;
}

export const EmployeeStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed((store) => {
    const filteredEmployees = computed(() => {
      const query = store.searchQuery().trim().toLowerCase();
      const group = store.groupFilter();
      const status = store.statusFilter();
      const sortField = store.sortField();
      const sortDirection = store.sortDirection();

      const filtered = store.employees().filter((employee) => {
        if (group && employee.group !== group) {
          return false;
        }

        if (status && employee.status !== status) {
          return false;
        }

        if (query) {
          const matchesQuery =
            employee.username.toLowerCase().includes(query) ||
            employee.firstName.toLowerCase().includes(query) ||
            employee.lastName.toLowerCase().includes(query) ||
            employee.email.toLowerCase().includes(query) ||
            employee.group.toLowerCase().includes(query) ||
            employee.status.toLowerCase().includes(query);

          if (!matchesQuery) {
            return false;
          }
        }

        return true;
      });

      if (sortField && sortDirection) {
        return [...filtered].sort((a, b) => compareEmployees(a, b, sortField, sortDirection));
      }

      return filtered;
    });

    const totalFiltered = computed(() => filteredEmployees().length);
    const totalPages = computed(() =>
      Math.max(1, Math.ceil(totalFiltered() / Math.max(1, store.pageSize()))),
    );
    const paginatedEmployees = computed(() => {
      const safePage = Math.min(store.currentPage(), totalPages());
      const start = (safePage - 1) * store.pageSize();
      return filteredEmployees().slice(start, start + store.pageSize());
    });
    const hasActiveFilters = computed(
      () =>
        store.groupFilter() !== null ||
        store.statusFilter() !== null ||
        (store.sortField() !== null && store.sortDirection() !== null),
    );

    return {
      filteredEmployees,
      totalFiltered,
      totalPages,
      paginatedEmployees,
      hasActiveFilters,
    };
  }),
  withMethods(
    (
      store,
      employeeService = inject(EmployeeService),
      notificationStore = inject(NotificationStore),
      loginStore = inject(LoginStore),
    ) => ({
    setSearchQuery(searchQuery: string): void {
      patchState(store, { searchQuery, currentPage: 1 });
    },

    setGroupFilter(groupFilter: string | null): void {
      const resetSort = groupFilter !== null && store.sortField() === 'group';
      patchState(store, {
        groupFilter,
        currentPage: 1,
        ...(resetSort ? { sortField: null, sortDirection: null } : {}),
      });
    },

    setStatusFilter(statusFilter: EmployeeStatus | null): void {
      const resetSort = statusFilter !== null && store.sortField() === 'status';
      patchState(store, {
        statusFilter,
        currentPage: 1,
        ...(resetSort ? { sortField: null, sortDirection: null } : {}),
      });
    },

    toggleSort(field: EmployeeSortField): void {
      if (store.sortField() !== field) {
        patchState(store, { sortField: field, sortDirection: 'asc', currentPage: 1 });
        return;
      }

      if (store.sortDirection() === 'asc') {
        patchState(store, { sortDirection: 'desc', currentPage: 1 });
        return;
      }

      patchState(store, { sortField: null, sortDirection: null, currentPage: 1 });
    },

    applyMobileFilters(options: {
      groupFilter: string | null;
      statusFilter: EmployeeStatus | null;
      sortField: EmployeeSortField | null;
      sortDirection: EmployeeSortDirection;
    }): void {
      let nextSortField = options.sortField;
      let nextSortDirection = options.sortField ? (options.sortDirection ?? 'asc') : null;

      if (options.groupFilter !== null && nextSortField === 'group') {
        nextSortField = null;
        nextSortDirection = null;
      }

      if (options.statusFilter !== null && nextSortField === 'status') {
        nextSortField = null;
        nextSortDirection = null;
      }

      patchState(store, {
        groupFilter: options.groupFilter,
        statusFilter: options.statusFilter,
        sortField: nextSortField,
        sortDirection: nextSortDirection,
        currentPage: 1,
      });
    },

    resetFilters(): void {
      patchState(store, {
        groupFilter: null,
        statusFilter: null,
        sortField: null,
        sortDirection: null,
        currentPage: 1,
      });
    },

    setPage(page: number): void {
      const clamped = Math.min(Math.max(1, page), store.totalPages());
      patchState(store, { currentPage: clamped });
    },

    setPageSize(pageSize: number): void {
      patchState(store, { pageSize, currentPage: 1 });
    },

    setEditOrigin(editOrigin: EmployeeEditOrigin): void {
      patchState(store, { editOrigin });
    },

    filterFromDashboard(filters: {
      statusFilter?: EmployeeStatus | null;
      groupFilter?: string | null;
    }): void {
      patchState(store, {
        searchQuery: '',
        statusFilter: filters.statusFilter ?? null,
        groupFilter: filters.groupFilter ?? null,
        sortField: null,
        sortDirection: null,
        currentPage: 1,
      });
    },

    getById(id: string): Employee | undefined {
      return store.employees().find((item) => item.id === id);
    },

    isUsernameTaken(username: string, excludeId?: string): boolean {
      const normalized = username.trim().toLowerCase();
      return store
        .employees()
        .some((item) => item.username.toLowerCase() === normalized && item.id !== excludeId);
    },

    addEmployee(payload: EmployeeUpsertPayload, createdBy: string): Employee {
      const now = new Date().toISOString();
      const created: Employee = {
        id: `emp-${Date.now()}`,
        username: payload.username.trim(),
        firstName: payload.firstName.trim(),
        lastName: payload.lastName.trim(),
        email: payload.email.trim(),
        birthDate: payload.birthDate,
        basicSalary: payload.basicSalary,
        status: 'active',
        group: payload.group,
        description: payload.description.trim(),
        createdBy,
        createdAt: now,
        modifiedBy: null,
        modifiedAt: null,
      };

      const nextEmployees = [created, ...store.employees()];
      employeeService.saveEmployees(nextEmployees);
      patchState(store, { employees: nextEmployees });
      notificationStore.notify({
        type: 'add',
        actorName: createdBy,
        employeeName: `${created.firstName} ${created.lastName}`,
        username: created.username,
        group: created.group,
        status: created.status,
      });
      return created;
    },

    updateEmployee(
      id: string,
      payload: EmployeeUpsertPayload,
      modifiedBy: string,
    ): Employee | null {
      const existing = store.employees().find((item) => item.id === id);
      if (!existing) {
        return null;
      }

      const updated: Employee = {
        ...existing,
        username: payload.username.trim(),
        firstName: payload.firstName.trim(),
        lastName: payload.lastName.trim(),
        email: payload.email.trim(),
        birthDate: payload.birthDate,
        basicSalary: payload.basicSalary,
        status: payload.status ?? existing.status,
        group: payload.group,
        description: payload.description.trim(),
        modifiedBy,
        modifiedAt: new Date().toISOString(),
      };

      const changes: NotificationChange[] = [];
      const diffFields: readonly (keyof Pick<
        Employee,
        | 'firstName'
        | 'lastName'
        | 'username'
        | 'email'
        | 'birthDate'
        | 'basicSalary'
        | 'group'
        | 'status'
        | 'description'
      >)[] = [
        'firstName',
        'lastName',
        'username',
        'email',
        'birthDate',
        'basicSalary',
        'group',
        'status',
        'description',
      ];

      for (const field of diffFields) {
        const beforeVal = String(existing[field]);
        const afterVal = String(updated[field]);
        if (beforeVal !== afterVal) {
          changes.push({ field, before: beforeVal, after: afterVal });
        }
      }

      const nextEmployees = store.employees().map((item) => (item.id === id ? updated : item));
      employeeService.saveEmployees(nextEmployees);
      patchState(store, { employees: nextEmployees });
      notificationStore.notify({
        type: 'edit',
        actorName: modifiedBy,
        employeeName: `${updated.firstName} ${updated.lastName}`,
        username: updated.username,
        group: updated.group,
        status: updated.status,
        changes,
      });
      return updated;
    },

    deleteEmployee(id: string): void {
      const target = store.employees().find((item) => item.id === id);
      const remaining = store.employees().filter((item) => item.id !== id);
      const nextEmployees =
        remaining.length === 0 ? employeeService.getSeedEmployees() : remaining;
      employeeService.saveEmployees(nextEmployees);

      const nextTotalPages = Math.max(
        1,
        Math.ceil(nextEmployees.length / Math.max(1, store.pageSize())),
      );
      patchState(store, {
        employees: nextEmployees,
        currentPage: Math.min(store.currentPage(), nextTotalPages),
      });

      if (target) {
        notificationStore.notify({
          type: 'delete',
          actorName: loginStore.user()?.displayName ?? 'Administrator',
          employeeName: `${target.firstName} ${target.lastName}`,
          username: target.username,
          group: target.group,
          status: target.status,
        });
      }
    },
  })),
  withHooks({
    onInit(store) {
      const employeeService = inject(EmployeeService);
      patchState(store, { employees: employeeService.loadEmployees() });
    },
  }),
);
