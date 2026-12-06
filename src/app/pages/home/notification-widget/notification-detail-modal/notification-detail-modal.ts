import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { Dialog } from 'primeng/dialog';
import { BackofficeButton } from '../../../../shared/components';
import {
  LanguageStore,
  type AppNotification,
  type NotificationActionType,
  type NotificationChangeField,
} from '../../../../shared/services';
import { HOME_PROPERTIES } from '../../home-properties';

@Component({
  selector: 'notification-detail-modal',
  imports: [Dialog, BackofficeButton],
  templateUrl: './notification-detail-modal.html',
  styleUrl: './notification-detail-modal.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationDetailModal {
  private readonly languageStore = inject(LanguageStore);

  readonly visible = model(false);
  readonly notification = input<AppNotification | null>(null);

  protected readonly copy = computed(() => HOME_PROPERTIES.dict[this.languageStore.language()]);

  close(): void {
    this.visible.set(false);
  }

  protected notificationStory(item: AppNotification): string {
    const actor = item.actorName || 'Administrator';
    return `${actor} ${this.copy().actionStories[item.type]}`;
  }

  protected statusText(status?: string): string {
    if (!status) {
      return '-';
    }
    return status === 'active' ? this.copy().active : this.copy().inactive;
  }

  protected formatChangeValue(field: NotificationChangeField, raw: string): string {
    if (field === 'status') {
      return this.statusText(raw);
    }

    if (field === 'basicSalary') {
      const amount = Number(raw);
      if (Number.isFinite(amount)) {
        const formatted = new Intl.NumberFormat('id-ID', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(amount);
        return `Rp ${formatted}`;
      }
    }

    if (field === 'birthDate') {
      const date = new Date(raw);
      if (!Number.isNaN(date.getTime())) {
        const locale = this.languageStore.language() === 'id' ? 'id-ID' : 'en-US';
        return new Intl.DateTimeFormat(locale, {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }).format(date);
      }
    }

    return raw || '-';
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
