import { DOCUMENT } from '@angular/common';
import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withHooks, withMethods, withState } from '@ngrx/signals';

export type AppLanguage = 'id' | 'en';

export const LANGUAGE_STORAGE_KEY = 'backoffice-language';

interface LanguageState {
  readonly language: AppLanguage;
}

const initialState: LanguageState = {
  language: 'id',
};

function readStoredLanguage(win: Window | null): AppLanguage {
  try {
    const stored = win?.localStorage.getItem(LANGUAGE_STORAGE_KEY) ?? null;
    return stored === 'en' ? 'en' : 'id';
  } catch {
    return 'id';
  }
}

function writeStoredLanguage(win: Window | null, language: AppLanguage): void {
  try {
    win?.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {}
}

export const LanguageStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed((store) => ({
    isIndonesian: computed(() => store.language() === 'id'),
    isEnglish: computed(() => store.language() === 'en'),
  })),
  withMethods((store, doc = inject(DOCUMENT)) => ({
    setLanguage(language: AppLanguage): void {
      patchState(store, { language });
      writeStoredLanguage(doc.defaultView, language);
      doc.documentElement.lang = language;
    },

    toggleLanguage(): void {
      const next: AppLanguage = store.language() === 'id' ? 'en' : 'id';
      patchState(store, { language: next });
      writeStoredLanguage(doc.defaultView, next);
      doc.documentElement.lang = next;
    },
  })),
  withHooks({
    onInit(store) {
      const doc = inject(DOCUMENT);
      const storedLanguage = readStoredLanguage(doc.defaultView);
      patchState(store, { language: storedLanguage });
      doc.documentElement.lang = storedLanguage;
    },
  }),
);
