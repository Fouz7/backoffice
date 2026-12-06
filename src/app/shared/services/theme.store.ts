import { DOCUMENT } from '@angular/common';
import { computed, DestroyRef, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withHooks, withMethods, withState } from '@ngrx/signals';

export type ThemeMode = 'light' | 'system' | 'dark';

export const THEME_MODES: readonly ThemeMode[] = ['light', 'system', 'dark'];
export const THEME_STORAGE_KEY = 'backoffice-theme';

interface ThemeState {
  readonly mode: ThemeMode;
  readonly systemPrefersDark: boolean;
}

const initialState: ThemeState = {
  mode: 'system',
  systemPrefersDark: false,
};

function isThemeMode(value: string | null): value is ThemeMode {
  return value === 'light' || value === 'system' || value === 'dark';
}

function readStoredTheme(win: Window | null): ThemeMode {
  try {
    const stored = win?.localStorage.getItem(THEME_STORAGE_KEY) ?? null;
    return isThemeMode(stored) ? stored : 'system';
  } catch {
    return 'system';
  }
}

function writeStoredTheme(win: Window | null, mode: ThemeMode): void {
  try {
    win?.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {}
}

function resolveIsDark(mode: ThemeMode, systemPrefersDark: boolean): boolean {
  return mode === 'system' ? systemPrefersDark : mode === 'dark';
}

function applyThemeClass(doc: Document, isDark: boolean): void {
  const root = doc.documentElement;
  root.classList.toggle('app-dark', isDark);
  root.classList.toggle('app-light', !isDark);
}

export const ThemeStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed((store) => ({
    resolvedTheme: computed<'light' | 'dark'>(() =>
      resolveIsDark(store.mode(), store.systemPrefersDark()) ? 'dark' : 'light',
    ),
    isDark: computed(() => resolveIsDark(store.mode(), store.systemPrefersDark())),
    activeIndex: computed(() => THEME_MODES.indexOf(store.mode())),
  })),
  withMethods((store, doc = inject(DOCUMENT)) => ({
    setTheme(mode: ThemeMode): void {
      patchState(store, { mode });
      writeStoredTheme(doc.defaultView, mode);
      applyThemeClass(doc, resolveIsDark(mode, store.systemPrefersDark()));
    },
  })),
  withHooks({
    onInit(store) {
      const doc = inject(DOCUMENT);
      const destroyRef = inject(DestroyRef);
      const win = doc.defaultView;
      const mediaQuery = win?.matchMedia?.('(prefers-color-scheme: dark)') ?? null;
      const storedMode = readStoredTheme(win);
      const prefersDark = mediaQuery?.matches ?? false;

      patchState(store, {
        mode: storedMode,
        systemPrefersDark: prefersDark,
      });

      applyThemeClass(doc, resolveIsDark(storedMode, prefersDark));

      if (mediaQuery) {
        const handleChange = (event: MediaQueryListEvent): void => {
          patchState(store, { systemPrefersDark: event.matches });
          if (store.mode() === 'system') {
            applyThemeClass(doc, event.matches);
          }
        };

        mediaQuery.addEventListener('change', handleChange);
        destroyRef.onDestroy(() => mediaQuery.removeEventListener('change', handleChange));
      }
    },
  }),
);
