import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EMPLOYEE_STORAGE_KEY, EmployeeStore } from '../service';
import { EmployeeList } from './employee-list';

describe('EmployeeList', () => {
  let component: EmployeeList;
  let employeeStore: InstanceType<typeof EmployeeStore>;

  beforeEach(() => {
    localStorage.removeItem(EMPLOYEE_STORAGE_KEY);
    TestBed.configureTestingModule({
      imports: [EmployeeList],
      providers: [provideRouter([])],
    });

    employeeStore = TestBed.inject(EmployeeStore);
    component = TestBed.createComponent(EmployeeList).componentInstance;
  });

  afterEach(() => {
    localStorage.removeItem(EMPLOYEE_STORAGE_KEY);
  });

  it('should filter and search via EmployeeStore and reset mobile sort when group/status filtered', () => {
    const firstNik = employeeStore.employees()[0].username;
    component.onSearch(firstNik);
    expect(employeeStore.totalFiltered()).toBe(1);

    component.onSearch('');
    component.openMobileFilters();
    component.onDraftGroupChange('IT');
    component.applyMobileFilters();
    expect(employeeStore.groupFilter()).toBe('IT');

    component.resetMobileFilters();
    expect(employeeStore.groupFilter()).toBeNull();
  });

  it('should confirm delete and remove targeted employee', () => {
    const first = employeeStore.employees()[0];
    component.requestDelete(first);
    component.confirmDelete();

    expect(employeeStore.getById(first.id)).toBeUndefined();
    expect(employeeStore.employees().length).toBe(99);
  });
});
