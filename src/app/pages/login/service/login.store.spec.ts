import { TestBed } from '@angular/core/testing';
import { AUTH_STORAGE_KEY, LOGIN_DELAY_MS, LoginService, LoginStore } from './index';

describe('LoginStore', () => {
  let store: InstanceType<typeof LoginStore>;
  let loginService: LoginService;

  beforeEach(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    TestBed.configureTestingModule({
      providers: [{ provide: LOGIN_DELAY_MS, useValue: 0 }],
    });
    store = TestBed.inject(LoginStore);
    loginService = TestBed.inject(LoginService);
  });

  afterEach(() => {
    store.logout();
    localStorage.removeItem(AUTH_STORAGE_KEY);
  });

  it('should load accounts from LoginService into store state', () => {
    loginService.getAccounts().subscribe((accounts) => store.setAccounts(accounts));

    expect(store.accounts().length).toBeGreaterThan(0);
    expect(store.accounts()[0]?.username).toBe('admin');
  });

  it('should login with valid credentials and logout cleanly', () => {
    store.login({ username: 'admin', password: 'R@h4sia!' });

    expect(store.isLoggedIn()).toBe(true);
    expect(store.user()?.username).toBe('admin');
    expect(store.user()?.displayName).toBe('Administrator');
    expect(store.error()).toBeNull();

    store.logout();

    expect(store.isLoggedIn()).toBe(false);
    expect(store.user()).toBeNull();
  });

  it('should set error when username is unregistered or password is wrong and clear cleanly', () => {
    store.login({ username: 'guest', password: 'any' });
    expect(store.isLoggedIn()).toBe(false);
    expect(store.error()).toBe('Username tidak terdaftar.');

    store.clearError();
    expect(store.error()).toBeNull();

    store.login({ username: 'admin', password: 'invalid' });
    expect(store.isLoggedIn()).toBe(false);
    expect(store.error()).toBe('Kata sandi salah.');
  });
});
