import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { AUTH_STORAGE_KEY, LOGIN_DELAY_MS, LoginStore } from '../../login/service';
import { EMPLOYEE_STORAGE_KEY, EmployeeStore } from '../service';
import { EmployeeForm } from './employee-form';

describe('EmployeeForm', () => {
  let employeeStore: InstanceType<typeof EmployeeStore>;
  let loginStore: InstanceType<typeof LoginStore>;
  let router: Router;

  beforeEach(() => {
    localStorage.removeItem(EMPLOYEE_STORAGE_KEY);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    TestBed.configureTestingModule({
      imports: [EmployeeForm],
      providers: [
        provideRouter([]),
        { provide: LOGIN_DELAY_MS, useValue: 0 },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({}),
            },
          },
        },
      ],
    });

    employeeStore = TestBed.inject(EmployeeStore);
    loginStore = TestBed.inject(LoginStore);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    loginStore.login({ username: 'admin', password: 'R@h4sia!' });
  });

  afterEach(() => {
    loginStore.logout();
    localStorage.removeItem(EMPLOYEE_STORAGE_KEY);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  });

  it('should validate email and decimal basicSalary before allowing save', async () => {
    const component = TestBed.createComponent(EmployeeForm).componentInstance;
    component.model.set({
      firstName: 'Budi',
      lastName: 'Santoso',
      username: '260998877',
      email: 'not-an-email',
      birthDate: '1994-03-15T00:00:00.000Z',
      basicSalary: 'abc',
      group: 'IT',
      description: 'Backend Engineer',
      status: 'active',
    });

    const submitted = await component.requestSave();

    expect(submitted).toBe(false);
    expect(component.saveDialogVisible()).toBe(false);
    expect(component.employeeForm.email().errors().length).toBeGreaterThan(0);
    expect(component.employeeForm.basicSalary().errors().length).toBeGreaterThan(0);
  });

  it('should add new active employee with displayName createdBy on confirmSave', async () => {
    const component = TestBed.createComponent(EmployeeForm).componentInstance;
    component.model.set({
      firstName: 'Nadia',
      lastName: 'Putri',
      username: '260991234',
      email: 'nadia.putri@backoffice.co.id',
      birthDate: '1996-08-20T00:00:00.000Z',
      basicSalary: '12500000.50',
      group: 'HR',
      description: 'People Operations',
      status: 'active',
    });

    const submitted = await component.requestSave();
    expect(submitted).toBe(true);
    expect(component.saveDialogVisible()).toBe(true);

    component.confirmSave();
    const added = employeeStore.employees().find((item) => item.username === '260991234');
    expect(added).toBeTruthy();
    expect(added?.status).toBe('active');
    expect(added?.basicSalary).toBe(12500000.5);
    expect(added?.createdBy).toBe('Administrator');
    expect(added?.modifiedBy).toBeNull();
  });
});
