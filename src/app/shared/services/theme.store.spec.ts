import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { THEME_STORAGE_KEY, ThemeStore } from './theme.store';

describe('ThemeStore', () => {
  beforeEach(() => {
    localStorage.removeItem(THEME_STORAGE_KEY);
    document.documentElement.classList.remove('app-dark', 'app-light');
  });

  afterEach(() => {
    localStorage.removeItem(THEME_STORAGE_KEY);
    document.documentElement.classList.remove('app-dark', 'app-light');
  });

  it('should default to system theme when storage is empty', () => {
    TestBed.configureTestingModule({});
    const store = TestBed.inject(ThemeStore);

    expect(store.mode()).toBe('system');
    expect(store.activeIndex()).toBe(1);
  });

  it('should persist light, system, and dark modes to localStorage and update root classes', () => {
    TestBed.configureTestingModule({});
    const store = TestBed.inject(ThemeStore);
    const doc = TestBed.inject(DOCUMENT);

    store.setTheme('dark');
    expect(store.mode()).toBe('dark');
    expect(store.isDark()).toBe(true);
    expect(store.resolvedTheme()).toBe('dark');
    expect(store.activeIndex()).toBe(2);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(doc.documentElement.classList.contains('app-dark')).toBe(true);
    expect(doc.documentElement.classList.contains('app-light')).toBe(false);

    store.setTheme('light');
    expect(store.mode()).toBe('light');
    expect(store.isDark()).toBe(false);
    expect(store.resolvedTheme()).toBe('light');
    expect(store.activeIndex()).toBe(0);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(doc.documentElement.classList.contains('app-light')).toBe(true);
    expect(doc.documentElement.classList.contains('app-dark')).toBe(false);
  });

  it('should restore saved theme from localStorage on initialization', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    TestBed.configureTestingModule({});
    const store = TestBed.inject(ThemeStore);

    expect(store.mode()).toBe('dark');
    expect(store.isDark()).toBe(true);
  });

  it('should follow OS matchMedia updates while in system mode', () => {
    const listeners: Array<(event: MediaQueryListEvent) => void> = [];
    const originalMatchMedia = window.matchMedia;

    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: () => ({
        matches: true,
        media: '(prefers-color-scheme: dark)',
        addEventListener: (_type: string, cb: (event: MediaQueryListEvent) => void) => {
          listeners.push(cb);
        },
        removeEventListener: (_type: string, cb: (event: MediaQueryListEvent) => void) => {
          const index = listeners.indexOf(cb);
          if (index >= 0) {
            listeners.splice(index, 1);
          }
        },
      }),
    });

    try {
      TestBed.configureTestingModule({});
      const store = TestBed.inject(ThemeStore);

      expect(store.mode()).toBe('system');
      expect(store.isDark()).toBe(true);
      expect(document.documentElement.classList.contains('app-dark')).toBe(true);

      listeners.forEach((cb) => cb({ matches: false } as MediaQueryListEvent));
      expect(store.isDark()).toBe(false);
      expect(document.documentElement.classList.contains('app-light')).toBe(true);
    } finally {
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        writable: true,
        value: originalMatchMedia,
      });
    }
  });
});
