import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { AUTH_STORAGE_KEY, LOGIN_DELAY_MS, LoginStore } from '../../pages/login/service';
import { authGuard, guestGuard } from './auth.guard';

describe('authGuard & guestGuard', () => {
  let loginStore: InstanceType<typeof LoginStore>;
  let router: Router;

  beforeEach(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: LOGIN_DELAY_MS, useValue: 0 }],
    });

    loginStore = TestBed.inject(LoginStore);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    loginStore.logout();
    localStorage.removeItem(AUTH_STORAGE_KEY);
  });

  it('should redirect unauthenticated users to /login and allow guests on /login', () => {
    const authResult = TestBed.runInInjectionContext(() => authGuard({} as never, {} as never));
    const guestResult = TestBed.runInInjectionContext(() => guestGuard({} as never, {} as never));

    expect(authResult).toBeInstanceOf(UrlTree);
    expect(router.serializeUrl(authResult as UrlTree)).toBe('/login');
    expect(guestResult).toBe(true);
  });

  it('should allow authenticated users and redirect them away from /login', () => {
    loginStore.login({ username: 'admin', password: 'R@h4sia!' });

    const authResult = TestBed.runInInjectionContext(() => authGuard({} as never, {} as never));
    const guestResult = TestBed.runInInjectionContext(() => guestGuard({} as never, {} as never));

    expect(authResult).toBe(true);
    expect(guestResult).toBeInstanceOf(UrlTree);
    expect(router.serializeUrl(guestResult as UrlTree)).toBe('/');
  });
});
