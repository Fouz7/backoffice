import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { Tooltip } from 'primeng/tooltip';
import {
  LanguageStore,
  NotificationStore,
  type AppNotification,
  type NotificationActionType,
} from '../../../shared/services';
import { HOME_PROPERTIES } from '../home-properties';
import { NotificationDetailModal } from './notification-detail-modal/notification-detail-modal';

const SWIPE_DELETE_THRESHOLD = 100;

@Component({
  selector: 'notification-widget',
  imports: [Tooltip, NotificationDetailModal],
  templateUrl: './notification-widget.html',
  styleUrl: './notification-widget.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationWidget {
  private readonly destroyRef = inject(DestroyRef);
  private readonly languageStore = inject(LanguageStore);
  readonly notificationStore = inject(NotificationStore);

  private readonly pendingTimers = new Set<ReturnType<typeof setTimeout>>();
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;

  protected readonly swipingId = signal<string | null>(null);
  protected readonly swipeOffset = signal(0);
  protected readonly deletingDirections = signal<Record<string, 'left' | 'right'>>({});
  protected readonly selectedNotification = signal<AppNotification | null>(null);
  protected readonly detailDialogVisible = signal(false);

  protected readonly copy = computed(() => HOME_PROPERTIES.dict[this.languageStore.language()]);

  constructor() {
    this.destroyRef.onDestroy(() => {
      for (const timerId of this.pendingTimers) {
        clearTimeout(timerId);
      }
      this.pendingTimers.clear();
    });
  }

  openNotificationDetail(item: AppNotification): void {
    if (this.dragMoved) {
      this.dragMoved = false;
      return;
    }

    if (!item.read) {
      this.notificationStore.markAsRead(item.id);
    }

    this.selectedNotification.set({ ...item, read: true });
    this.detailDialogVisible.set(true);
  }

  markAllRead(): void {
    this.notificationStore.markAllAsRead();
  }

  clearAllNotifications(): void {
    this.notificationStore.clearAll();
  }

  onTouchStart(event: TouchEvent, id: string): void {
    if (event.touches.length === 0) {
      return;
    }
    this.beginSwipe(event.touches[0].clientX, event.touches[0].clientY, id);
  }

  onTouchMove(event: TouchEvent, id: string): void {
    if (event.touches.length === 0 || this.swipingId() !== id) {
      return;
    }
    const dx = event.touches[0].clientX - this.dragStartX;
    const dy = event.touches[0].clientY - this.dragStartY;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 5) {
      if (event.cancelable) {
        event.preventDefault();
      }
      this.dragMoved = true;
      this.swipeOffset.set(dx);
    }
  }

  onMouseDown(event: MouseEvent, id: string): void {
    this.beginSwipe(event.clientX, event.clientY, id);
  }

  onMouseMove(event: MouseEvent, id: string): void {
    if (this.swipingId() !== id) {
      return;
    }
    const dx = event.clientX - this.dragStartX;
    if (Math.abs(dx) > 5) {
      this.dragMoved = true;
    }
    this.swipeOffset.set(dx);
  }

  onSwipeEnd(id: string): void {
    if (this.swipingId() !== id) {
      return;
    }

    const offset = this.swipeOffset();
    this.swipingId.set(null);
    this.swipeOffset.set(0);

    if (Math.abs(offset) >= SWIPE_DELETE_THRESHOLD) {
      const dir: 'left' | 'right' = offset >= 0 ? 'right' : 'left';
      this.deletingDirections.update((map) => ({ ...map, [id]: dir }));
      const timerId = setTimeout(() => {
        this.pendingTimers.delete(timerId);
        this.notificationStore.removeNotification(id);
        this.deletingDirections.update((map) => {
          const next = { ...map };
          delete next[id];
          return next;
        });
      }, 280);
      this.pendingTimers.add(timerId);
    }
  }

  private beginSwipe(clientX: number, clientY: number, id: string): void {
    this.swipingId.set(id);
    this.swipeOffset.set(0);
    this.dragStartX = clientX;
    this.dragStartY = clientY;
    this.dragMoved = false;
  }

  protected itemOffset(id: string): number {
    return this.swipingId() === id ? this.swipeOffset() : 0;
  }

  protected itemOpacity(id: string, read: boolean): number | null {
    if (this.swipingId() === id) {
      return Math.max(0.2, 1 - Math.abs(this.swipeOffset()) / 280);
    }
    return read ? 0.68 : null;
  }

  protected notificationStory(item: AppNotification): string {
    const actor = item.actorName || 'Administrator';
    return `${actor} ${this.copy().actionStories[item.type]}`;
  }

  protected notificationIcon(type: NotificationActionType): string {
    if (type === 'add') {
      return 'pi pi-user-plus';
    }
    if (type === 'edit') {
      return 'pi pi-pencil';
    }
    return 'pi pi-trash';
  }

  protected formatTimestamp(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
      return '';
    }
    const locale = this.languageStore.language() === 'id' ? 'id-ID' : 'en-US';
    return new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }
}
