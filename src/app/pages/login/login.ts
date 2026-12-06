import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LoginForm } from './login-form/login-form';

@Component({
  selector: 'login',
  imports: [LoginForm],
  templateUrl: './login.html',
  styleUrl: './login.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {}
