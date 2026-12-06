import { TestBed } from '@angular/core/testing';
import { PrimeNG } from 'primeng/config';
import { App } from './app';
import { appConfig, BackofficeMaterialPreset } from './app.config';

describe('App', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: appConfig.providers,
    });
  });

  it('should create the app', () => {
    const app = TestBed.createComponent(App).componentInstance;
    expect(app).toBeTruthy();
  });

  it('should configure PrimeNG with Material theme', () => {
    const primeng = TestBed.inject(PrimeNG);
    expect(primeng.theme().preset).toBe(BackofficeMaterialPreset);
    expect(primeng.ripple()).toBe(true);
  });
});
