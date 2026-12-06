import { TestBed } from '@angular/core/testing';
import { EMPLOYEE_GROUPS, EMPLOYEE_STORAGE_KEY, EmployeeStore } from './index';

describe('EmployeeStore', () => {
  let store: InstanceType<typeof EmployeeStore>;

  beforeEach(() => {
    localStorage.removeItem(EMPLOYEE_STORAGE_KEY);
    TestBed.configureTestingModule({});
    store = TestBed.inject(EmployeeStore);
  });

  afterEach(() => {
    localStorage.removeItem(EMPLOYEE_STORAGE_KEY);
  });

  it('should seed 100 employees from JSON into localStorage across 10 groups', () => {
    expect(store.employees().length).toBe(100);
    expect(localStorage.getItem(EMPLOYEE_STORAGE_KEY)).toBeTruthy();

    const distinctGroups = new Set(store.employees().map((item) => item.group));
    expect(distinctGroups.size).toBe(EMPLOYEE_GROUPS.length);

    const hasEmptyModified = store.employees().some((item) => item.modifiedAt === null);
    const hasFilledModified = store.employees().some((item) => item.modifiedAt !== null);
    expect(hasEmptyModified).toBe(true);
    expect(hasFilledModified).toBe(true);
  });

  it('should combine group filter, status filter, search, and sort with AND logic', () => {
    store.setGroupFilter('IT');
    store.setStatusFilter('active');
    store.toggleSort('firstName');

    const results = store.filteredEmployees();
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((item) => item.group === 'IT' && item.status === 'active')).toBe(true);

    const target = results[0];
    store.setSearchQuery(target.username);
    expect(store.filteredEmployees().length).toBe(1);
    expect(store.filteredEmployees()[0]?.id).toBe(target.id);
  });

  it('should reset sort on group/status when filtering that field', () => {
    store.toggleSort('group');
    expect(store.sortField()).toBe('group');

    store.setGroupFilter('HR');
    expect(store.sortField()).toBeNull();
    expect(store.sortDirection()).toBeNull();

    store.applyMobileFilters({
      groupFilter: null,
      statusFilter: 'active',
      sortField: 'status',
      sortDirection: 'desc',
    });
    expect(store.sortField()).toBeNull();
    expect(store.sortDirection()).toBeNull();
  });

  it('should persist add, update, and delete to localStorage and auto-reset when all deleted', () => {
    const added = store.addEmployee(
      {
        username: '260999999',
        firstName: 'Rizky',
        lastName: 'Maulana',
        email: 'rizky.maulana@backoffice.co.id',
        birthDate: '1995-05-10T00:00:00.000Z',
        basicSalary: 15500000.75,
        group: 'IT',
        description: 'Senior Engineer',
      },
      'Administrator',
    );

    expect(added.status).toBe('active');
    expect(added.createdBy).toBe('Administrator');
    expect(added.modifiedBy).toBeNull();
    expect(store.employees().length).toBe(101);

    const updated = store.updateEmployee(
      added.id,
      {
        username: '260999999',
        firstName: 'Rizky',
        lastName: 'Maulana',
        email: 'rizky.maulana@backoffice.co.id',
        birthDate: '1995-05-10T00:00:00.000Z',
        basicSalary: 16000000.25,
        group: 'Finance',
        description: 'Principal Engineer',
        status: 'inactive',
      },
      'Administrator',
    );

    expect(updated?.status).toBe('inactive');
    expect(updated?.modifiedBy).toBe('Administrator');
    expect(updated?.modifiedAt).toBeTruthy();

    for (const item of [...store.employees()]) {
      store.deleteEmployee(item.id);
    }

    expect(store.employees().length).toBe(100);
  });
});
