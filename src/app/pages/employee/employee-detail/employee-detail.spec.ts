import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { EMPLOYEE_STORAGE_KEY, EmployeeStore } from '../service';
import { EmployeeDetail } from './employee-detail';

describe('EmployeeDetail', () => {
  let employeeStore: InstanceType<typeof EmployeeStore>;
  let router: Router;

  beforeEach(() => {
    localStorage.removeItem(EMPLOYEE_STORAGE_KEY);
    TestBed.configureTestingModule({
      imports: [EmployeeDetail],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: 'emp-001' }),
            },
          },
        },
      ],
    });

    employeeStore = TestBed.inject(EmployeeStore);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  afterEach(() => {
    localStorage.removeItem(EMPLOYEE_STORAGE_KEY);
  });

  it('should resolve employee by route id and reflect modified presence accurately', () => {
    const component = TestBed.createComponent(EmployeeDetail).componentInstance;
    const emp = component.employee();

    expect(emp).toBeTruthy();
    expect(emp?.id).toBe('emp-001');
    expect(component.hasModified()).toBe(Boolean(emp?.modifiedBy && emp?.modifiedAt));
  });

  it('should set edit origin to detail when navigating to edit', () => {
    const component = TestBed.createComponent(EmployeeDetail).componentInstance;
    component.goToEdit();

    expect(employeeStore.editOrigin()).toBe('detail');
  });
});
