import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { NOTIFICATION_STORAGE_KEY, NotificationStore } from '../../shared/services';
import { EMPLOYEE_STORAGE_KEY, EmployeeStore } from '../employee/service';
import { EmployeeGroupWidget } from './employee-group-widget/employee-group-widget';
import { EmployeeStatusWidget } from './employee-status-widget/employee-status-widget';
import { Home } from './home';
import { NotificationWidget } from './notification-widget/notification-widget';

describe('Home & Dashboard Widgets', () => {
  let employeeStore: InstanceType<typeof EmployeeStore>;
  let notificationStore: InstanceType<typeof NotificationStore>;
  let router: Router;

  beforeEach(() => {
    localStorage.removeItem(EMPLOYEE_STORAGE_KEY);
    localStorage.removeItem(NOTIFICATION_STORAGE_KEY);
    TestBed.configureTestingModule({
      imports: [Home, EmployeeStatusWidget, EmployeeGroupWidget, NotificationWidget],
      providers: [provideRouter([])],
    });
    employeeStore = TestBed.inject(EmployeeStore);
    notificationStore = TestBed.inject(NotificationStore);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
  });

  afterEach(() => {
    localStorage.removeItem(EMPLOYEE_STORAGE_KEY);
    localStorage.removeItem(NOTIFICATION_STORAGE_KEY);
  });

  it('should create home page and filter employee list from status and group widgets', () => {
    const home = TestBed.createComponent(Home).componentInstance;
    const statusWidget = TestBed.createComponent(EmployeeStatusWidget).componentInstance;
    const groupWidget = TestBed.createComponent(EmployeeGroupWidget).componentInstance;

    expect(home).toBeTruthy();

    statusWidget.goToStatus('active');
    expect(employeeStore.statusFilter()).toBe('active');
    expect(employeeStore.groupFilter()).toBeNull();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/employees');

    groupWidget.goToGroup('IT');
    expect(employeeStore.groupFilter()).toBe('IT');
    expect(employeeStore.statusFilter()).toBeNull();
  });

  it('should open detail popup on click and delete notification when swiped past threshold', () => {
    vi.useFakeTimers();
    const widget = TestBed.createComponent(NotificationWidget).componentInstance;
    notificationStore.notify({
      type: 'add',
      actorName: 'Administrator',
      employeeName: 'Adi Pratama',
      username: '190624550',
      group: 'IT',
      status: 'active',
    });
    notificationStore.notify({
      type: 'edit',
      actorName: 'Administrator',
      employeeName: 'Budi Santoso',
      username: '160915847',
      group: 'HR',
      status: 'active',
    });

    expect(notificationStore.unreadCount()).toBe(2);

    const [first, second] = notificationStore.items();
    widget.openNotificationDetail(first);
    expect(notificationStore.unreadCount()).toBe(1);

    widget.onMouseDown({ clientX: 150, clientY: 10 } as MouseEvent, second.id);
    widget.onMouseMove({ clientX: 20, clientY: 10 } as MouseEvent, second.id);
    widget.onSwipeEnd(second.id);
    vi.advanceTimersByTime(300);

    expect(notificationStore.items().length).toBe(1);
    expect(notificationStore.unreadCount()).toBe(0);
    vi.useRealTimers();
  });
});
