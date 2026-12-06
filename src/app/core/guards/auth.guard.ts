import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { LoginStore } from '../../pages/login/service';

export const authGuard: CanActivateFn = () => {
  const loginStore = inject(LoginStore);
  const router = inject(Router);
  return loginStore.isLoggedIn() ? true : router.createUrlTree(['/login']);
};

export const guestGuard: CanActivateFn = () => {
  const loginStore = inject(LoginStore);
  const router = inject(Router);
  return loginStore.isLoggedIn() ? router.createUrlTree(['/']) : true;
};
