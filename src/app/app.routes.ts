import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/home/home').then((m) => m.Home),
      },
      {
        path: 'employees',
        loadComponent: () =>
          import('./pages/employee/employee-list/employee-list').then((m) => m.EmployeeList),
      },
      {
        path: 'employees/add',
        loadComponent: () =>
          import('./pages/employee/employee-form/employee-form').then((m) => m.EmployeeForm),
      },
      {
        path: 'employees/:id',
        loadComponent: () =>
          import('./pages/employee/employee-detail/employee-detail').then((m) => m.EmployeeDetail),
      },
      {
        path: 'employees/:id/edit',
        loadComponent: () =>
          import('./pages/employee/employee-form/employee-form').then((m) => m.EmployeeForm),
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
