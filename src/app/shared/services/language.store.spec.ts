import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { LANGUAGE_STORAGE_KEY, LanguageStore } from './language.store';

describe('LanguageStore', () => {
  beforeEach(() => {
    localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    document.documentElement.lang = 'en';
  });

  afterEach(() => {
    localStorage.removeItem(LANGUAGE_STORAGE_KEY);
  });

  it('should default to Indonesian (id) when storage is empty', () => {
    TestBed.configureTestingModule({});
    const store = TestBed.inject(LanguageStore);
    const doc = TestBed.inject(DOCUMENT);

    expect(store.language()).toBe('id');
    expect(store.isIndonesian()).toBe(true);
    expect(store.isEnglish()).toBe(false);
    expect(doc.documentElement.lang).toBe('id');
  });

  it('should toggle and persist language to localStorage and html lang attribute', () => {
    TestBed.configureTestingModule({});
    const store = TestBed.inject(LanguageStore);
    const doc = TestBed.inject(DOCUMENT);

    store.toggleLanguage();
    expect(store.language()).toBe('en');
    expect(store.isEnglish()).toBe(true);
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en');
    expect(doc.documentElement.lang).toBe('en');

    store.setLanguage('id');
    expect(store.language()).toBe('id');
    expect(store.isIndonesian()).toBe(true);
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('id');
    expect(doc.documentElement.lang).toBe('id');
  });

  it('should restore saved language from localStorage on initialization', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en');
    TestBed.configureTestingModule({});
    const store = TestBed.inject(LanguageStore);

    expect(store.language()).toBe('en');
    expect(store.isEnglish()).toBe(true);
  });
});
