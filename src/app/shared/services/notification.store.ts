import { DOCUMENT } from '@angular/common';
import { computed, inject } from '@angular/core';
import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';
import { MessageService } from 'primeng/api';
import { LanguageStore, type AppLanguage } from './language.store';

export const NOTIFICATION_STORAGE_KEY = 'backoffice-notifications';

export type NotificationActionType = 'add' | 'edit' | 'delete';

export type NotificationChangeField =
  | 'firstName'
  | 'lastName'
  | 'username'
  | 'email'
  | 'birthDate'
  | 'basicSalary'
  | 'group'
  | 'status'
  | 'description';

export interface NotificationChange {
  readonly field: NotificationChangeField;
  readonly before: string;
  readonly after: string;
}

export interface AppNotification {
  readonly id: string;
  readonly type: NotificationActionType;
  readonly actorName: string;
  readonly employeeName: string;
  readonly username: string;
  readonly group?: string;
  readonly status?: string;
  readonly changes?: readonly NotificationChange[];
  readonly timestamp: string;
  readonly read: boolean;
}

export interface NotificationPayload {
  readonly type: NotificationActionType;
  readonly actorName: string;
  readonly employeeName: string;
  readonly username: string;
  readonly group?: string;
  readonly status?: string;
  readonly changes?: readonly NotificationChange[];
}

interface NotificationState {
  readonly items: readonly AppNotification[];
}

const TOAST_COPY = {
  id: {
    addTitle: 'Karyawan Ditambahkan',
    addDetail: (actor: string, name: string, nik: string) =>
      `${actor} menambahkan karyawan baru: ${name} (${nik}).`,
    editTitle: 'Karyawan Diperbarui',
    editDetail: (actor: string, name: string, nik: string) =>
      `${actor} memperbarui data karyawan: ${name} (${nik}).`,
    deleteTitle: 'Karyawan Dihapus',
    deleteDetail: (actor: string, name: string, nik: string) =>
      `${actor} menghapus karyawan: ${name} (${nik}).`,
  },
  en: {
    addTitle: 'Employee Added',
    addDetail: (actor: string, name: string, nik: string) =>
      `${actor} added a new employee: ${name} (${nik}).`,
    editTitle: 'Employee Updated',
    editDetail: (actor: string, name: string, nik: string) =>
      `${actor} updated an employee: ${name} (${nik}).`,
    deleteTitle: 'Employee Deleted',
    deleteDetail: (actor: string, name: string, nik: string) =>
      `${actor} deleted an employee: ${name} (${nik}).`,
  },
} as const;

function buildToastContent(
  payload: NotificationPayload,
  language: AppLanguage,
): { severity: 'success' | 'warn' | 'error'; summary: string; detail: string } {
  const dict = TOAST_COPY[language];
  const { type, actorName, employeeName, username } = payload;

  if (type === 'add') {
    return {
      severity: 'success',
      summary: dict.addTitle,
      detail: dict.addDetail(actorName, employeeName, username),
    };
  }
  if (type === 'edit') {
    return {
      severity: 'warn',
      summary: dict.editTitle,
      detail: dict.editDetail(actorName, employeeName, username),
    };
  }
  return {
    severity: 'error',
    summary: dict.deleteTitle,
    detail: dict.deleteDetail(actorName, employeeName, username),
  };
}

function loadStoredNotifications(win: Window | null): readonly AppNotification[] {
  try {
    const raw = win?.localStorage.getItem(NOTIFICATION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        return parsed as readonly AppNotification[];
      }
    }
  } catch {}
  return [];
}

function saveStoredNotifications(win: Window | null, items: readonly AppNotification[]): void {
  try {
    win?.localStorage.setItem(NOTIFICATION_STORAGE_KEY, JSON.stringify(items));
  } catch {}
}

export const NotificationStore = signalStore(
  { providedIn: 'root' },
  withState<NotificationState>({ items: [] }),
  withComputed((store) => ({
    unreadCount: computed(() => store.items().filter((item) => !item.read).length),
  })),
  withMethods((store) => {
    const doc = inject(DOCUMENT);
    const languageStore = inject(LanguageStore);
    const messageService = inject(MessageService, { optional: true });

    const persist = (items: readonly AppNotification[]): void => {
      patchState(store, { items });
      saveStoredNotifications(doc.defaultView, items);
    };

    return {
      init(): void {
        patchState(store, { items: loadStoredNotifications(doc.defaultView) });
      },

      notify(payload: NotificationPayload): void {
        const entry: AppNotification = {
          id: `notif-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          type: payload.type,
          actorName: payload.actorName,
          employeeName: payload.employeeName,
          username: payload.username,
          group: payload.group,
          status: payload.status,
          changes: payload.changes,
          timestamp: new Date().toISOString(),
          read: false,
        };

        persist([entry, ...store.items()].slice(0, 50));

        const toast = buildToastContent(payload, languageStore.language());
        messageService?.add({
          severity: toast.severity,
          summary: toast.summary,
          detail: toast.detail,
          life: 3500,
        });
      },

      markAsRead(id: string): void {
        persist(
          store.items().map((item) => (item.id === id ? { ...item, read: true } : item)),
        );
      },

      markAllAsRead(): void {
        persist(store.items().map((item) => ({ ...item, read: true })));
      },

      removeNotification(id: string): void {
        persist(store.items().filter((item) => item.id !== id));
      },

      clearAll(): void {
        persist([]);
      },
    };
  }),
  withHooks({
    onInit(store) {
      store.init();
    },
  }),
);
