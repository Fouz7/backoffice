import { DOCUMENT } from '@angular/common';
import { computed, inject } from '@angular/core';
import { tapResponse } from '@ngrx/operators';
import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { exhaustMap, pipe, tap } from 'rxjs';
import type { LoginAccount, LoginCredentials, LoginState, LoginUser } from './login.model';
import { LoginService } from './login.service';

export const AUTH_STORAGE_KEY = 'backoffice-auth-user';

const initialState: LoginState = {
  accounts: [],
  user: null,
  loading: false,
  error: null,
};

function readStoredUser(win: Window | null): LoginUser | null {
  try {
    const raw = win?.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as Partial<LoginUser>;
    if (
      typeof parsed.username === 'string' &&
      typeof parsed.displayName === 'string' &&
      typeof parsed.role === 'string'
    ) {
      return {
        username: parsed.username,
        displayName: parsed.displayName,
        role: parsed.role,
      };
    }

    return null;
  } catch {
    return null;
  }
}

function writeStoredUser(win: Window | null, user: LoginUser | null): void {
  try {
    if (user) {
      win?.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      win?.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {}
}

export const LoginStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed((store) => ({
    isLoggedIn: computed(() => store.user() !== null),
  })),
  withMethods((store, loginService = inject(LoginService), doc = inject(DOCUMENT)) => ({
    setAccounts(accounts: readonly LoginAccount[]): void {
      patchState(store, { accounts });
    },

    login: rxMethod<LoginCredentials>(
      pipe(
        tap(() => patchState(store, { loading: true, error: null })),
        exhaustMap((credentials) =>
          loginService.login(credentials).pipe(
            tapResponse({
              next: (user) => {
                writeStoredUser(doc.defaultView, user);
                patchState(store, { user, loading: false, error: null });
              },
              error: (err: Error) =>
                patchState(store, { user: null, loading: false, error: err.message }),
            }),
          ),
        ),
      ),
    ),

    clearError(): void {
      if (store.error() !== null) {
        patchState(store, { error: null });
      }
    },

    logout(): void {
      writeStoredUser(doc.defaultView, null);
      patchState(store, { user: null, loading: false, error: null });
    },
  })),
  withHooks({
    onInit(store) {
      const doc = inject(DOCUMENT);
      const storedUser = readStoredUser(doc.defaultView);
      if (storedUser) {
        patchState(store, { user: storedUser });
      }
    },
  }),
);
