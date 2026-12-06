import { inject, Injectable, InjectionToken } from '@angular/core';
import { Observable, of, switchMap, throwError, timer } from 'rxjs';
import type { LoginAccount, LoginCredentials, LoginUser } from './login.model';

export const LOGIN_DELAY_MS = new InjectionToken<number>('LOGIN_DELAY_MS', {
  providedIn: 'root',
  factory: () => 750,
});

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private readonly delayMs = inject(LOGIN_DELAY_MS);
  private readonly accounts: readonly LoginAccount[] = [
    {
      username: 'admin',
      password: 'R@h4sia!',
      displayName: 'Administrator',
      role: 'Admin',
    },
    {
      username: '160915847',
      password: 'R@h4sia!',
      displayName: 'Budi Santoso',
      role: 'HR Lead',
    },
  ];

  getAccounts(): Observable<readonly LoginAccount[]> {
    return of(this.accounts);
  }

  login(credentials: LoginCredentials): Observable<LoginUser> {
    const evaluate = (): Observable<LoginUser> => {
      const account = this.accounts.find((item) => item.username === credentials.username.trim());

      if (!account) {
        return throwError(() => new Error('Username tidak terdaftar.'));
      }

      if (account.password !== credentials.password) {
        return throwError(() => new Error('Kata sandi salah.'));
      }

      return of({
        username: account.username,
        displayName: account.displayName,
        role: account.role,
      });
    };

    if (this.delayMs <= 0) {
      return evaluate();
    }

    return timer(this.delayMs).pipe(switchMap(evaluate));
  }
}
