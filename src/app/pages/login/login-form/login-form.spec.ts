import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LANGUAGE_STORAGE_KEY, LanguageStore } from '../../../shared/services';
import { AUTH_STORAGE_KEY, LOGIN_DELAY_MS, LoginStore } from '../service';
import { LoginForm } from './login-form';

describe('LoginForm', () => {
  let component: LoginForm;
  let loginStore: InstanceType<typeof LoginStore>;
  let languageStore: InstanceType<typeof LanguageStore>;

  beforeEach(() => {
    localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    TestBed.configureTestingModule({
      imports: [LoginForm],
      providers: [provideRouter([]), { provide: LOGIN_DELAY_MS, useValue: 0 }],
    });

    loginStore = TestBed.inject(LoginStore);
    languageStore = TestBed.inject(LanguageStore);
    component = TestBed.createComponent(LoginForm).componentInstance;
  });

  afterEach(() => {
    loginStore.logout();
    languageStore.setLanguage('id');
    localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  });

  it('should sync accounts from LoginService into LoginStore on init', () => {
    expect(loginStore.accounts().length).toBeGreaterThan(0);
    expect(component.submitted()).toBe(false);
  });

  it('should fail required validation only for empty username when wrong password is entered', async () => {
    component.model.set({ username: '', password: 'wrongpass' });

    const submitted = await component.login();

    expect(submitted).toBe(false);
    expect(component.submitted()).toBe(true);
    expect(component.loginForm.username().errors()[0]?.message).toBe('Username wajib diisi.');
    expect(component.loginForm.password().errors()).toEqual([]);
    expect(loginStore.error()).toBeNull();
  });

  it('should fail required validation only for empty password when unregistered username is entered', async () => {
    component.model.set({ username: 'guest', password: '' });

    const submitted = await component.login();

    expect(submitted).toBe(false);
    expect(component.submitted()).toBe(true);
    expect(component.loginForm.username().errors()).toEqual([]);
    expect(component.loginForm.password().errors()[0]?.message).toBe('Kata sandi wajib diisi.');
    expect(loginStore.error()).toBeNull();
  });

  it('should fail required validation on both fields when submitted empty', async () => {
    const submitted = await component.login();

    expect(submitted).toBe(false);
    expect(component.submitted()).toBe(true);
    expect(component.loginForm.username().errors()[0]?.message).toBe('Username wajib diisi.');
    expect(component.loginForm.password().errors()[0]?.message).toBe('Kata sandi wajib diisi.');
    expect(loginStore.error()).toBeNull();
  });

  it('should surface store auth errors without field errors for unregistered user or wrong password', async () => {
    component.model.set({ username: 'guest', password: 'wrong' });
    await component.login();

    expect(component.loginForm.username().errors()).toEqual([]);
    expect(component.loginForm.password().errors()).toEqual([]);
    expect(loginStore.error()).toBe('Username tidak terdaftar.');

    component.clearValidation();
    expect(component.submitted()).toBe(false);
    expect(loginStore.error()).toBeNull();

    component.model.set({ username: 'admin', password: 'wrong' });
    await component.login();

    expect(component.loginForm.username().errors()).toEqual([]);
    expect(component.loginForm.password().errors()).toEqual([]);
    expect(loginStore.error()).toBe('Kata sandi salah.');
  });

  it('should login with admin and R@h4sia!', async () => {
    component.model.set({ username: 'admin', password: 'R@h4sia!' });

    const submitted = await component.login();

    expect(submitted).toBe(true);
    expect(component.loginForm().valid()).toBe(true);
    expect(loginStore.isLoggedIn()).toBe(true);
    expect(loginStore.user()?.username).toBe('admin');
  });

  it('should translate copy and validation messages when switching to English', async () => {
    languageStore.setLanguage('en');

    expect(component.copy().loginButton).toBe('Sign In');

    await component.login();
    expect(component.loginForm.username().errors()[0]?.message).toBe('Username is required.');
    expect(component.loginForm.password().errors()[0]?.message).toBe('Password is required.');

    component.model.set({ username: 'admin', password: 'wrong' });
    await component.login();
    expect(component.errorMessage()).toBe('Invalid password.');
  });
});
