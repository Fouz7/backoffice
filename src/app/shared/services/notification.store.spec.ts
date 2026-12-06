import { TestBed } from '@angular/core/testing';
import { MessageService } from 'primeng/api';
import { NOTIFICATION_STORAGE_KEY, NotificationStore } from './notification.store';

describe('NotificationStore', () => {
  let store: InstanceType<typeof NotificationStore>;
  let messageService: MessageService;

  beforeEach(() => {
    localStorage.removeItem(NOTIFICATION_STORAGE_KEY);
    TestBed.configureTestingModule({
      providers: [MessageService],
    });
    store = TestBed.inject(NotificationStore);
    messageService = TestBed.inject(MessageService);
  });

  afterEach(() => {
    localStorage.removeItem(NOTIFICATION_STORAGE_KEY);
  });

  it('should persist notifications with actorName and trigger colored toast severities', () => {
    const spy = vi.spyOn(messageService, 'add');

    store.notify({
      type: 'add',
      actorName: 'Administrator',
      employeeName: 'Adi Pratama',
      username: '190624550',
      group: 'IT',
      status: 'active',
    });
    store.notify({
      type: 'edit',
      actorName: 'Administrator',
      employeeName: 'Budi Santoso',
      username: '160915847',
      group: 'HR',
      status: 'active',
    });
    store.notify({
      type: 'delete',
      actorName: 'Administrator',
      employeeName: 'Citra Wijaya',
      username: '200314190',
      group: 'Transaction',
      status: 'inactive',
    });

    expect(store.items().length).toBe(3);
    expect(store.unreadCount()).toBe(3);
    expect(store.items()[0].actorName).toBe('Administrator');
    expect(spy).toHaveBeenNthCalledWith(1, expect.objectContaining({ severity: 'success' }));
    expect(spy).toHaveBeenNthCalledWith(2, expect.objectContaining({ severity: 'warn' }));
    expect(spy).toHaveBeenNthCalledWith(3, expect.objectContaining({ severity: 'error' }));
    expect(localStorage.getItem(NOTIFICATION_STORAGE_KEY)).toContain('190624550');
  });

  it('should decrease unreadCount on markAsRead, removeNotification, and markAllAsRead', () => {
    store.notify({
      type: 'add',
      actorName: 'Administrator',
      employeeName: 'Adi Pratama',
      username: '190624550',
    });
    store.notify({
      type: 'edit',
      actorName: 'Administrator',
      employeeName: 'Budi Santoso',
      username: '160915847',
    });
    store.notify({
      type: 'delete',
      actorName: 'Administrator',
      employeeName: 'Citra Wijaya',
      username: '200314190',
    });

    const [first, second] = store.items();
    store.markAsRead(first.id);
    expect(store.unreadCount()).toBe(2);

    store.removeNotification(second.id);
    expect(store.items().length).toBe(2);
    expect(store.unreadCount()).toBe(1);

    store.markAllAsRead();
    expect(store.unreadCount()).toBe(0);
  });
});
