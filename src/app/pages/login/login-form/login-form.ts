import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormField, FormRoot, form, required, submit, validate } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { Message } from 'primeng/message';
import {
  BackofficeButton,
  BackofficeInputPassword,
  BackofficeInputText,
  LanguageSwitcher,
  ThemeSwitcher,
} from '../../../shared/components';
import { LanguageStore } from '../../../shared/services';
import { LOGIN_PROPERTIES } from '../login-properties';
import { type LoginCredentials, LoginService, LoginStore } from '../service';

@Component({
  selector: 'login-form',
  imports: [
    FormRoot,
    FormField,
    Message,
    BackofficeButton,
    BackofficeInputText,
    BackofficeInputPassword,
    LanguageSwitcher,
    ThemeSwitcher,
  ],
  templateUrl: './login-form.html',
  styleUrl: './login-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginForm {
  private readonly loginService = inject(LoginService);
  private readonly languageStore = inject(LanguageStore);
  private readonly router = inject(Router);
  readonly loginStore = inject(LoginStore);

  readonly copy = computed(() => LOGIN_PROPERTIES.dict[this.languageStore.language()]);
  readonly errorMessage = computed(() => {
    const error = this.loginStore.error();
    if (!error) {
      return null;
    }

    if (error === LOGIN_PROPERTIES.dict.id.usernameNotFound) {
      return this.copy().usernameNotFound;
    }

    if (error === LOGIN_PROPERTIES.dict.id.wrongPassword) {
      return this.copy().wrongPassword;
    }

    return error;
  });

  readonly submitted = signal(false);
  readonly model = signal<LoginCredentials>({
    username: '',
    password: '',
  });

  readonly loginForm = form(
    this.model,
    (schema) => {
      required(schema.username, {
        error: () => ({ kind: 'required', message: this.copy().usernameRequired }),
      });
      validate(schema.username, ({ value }) => {
        if (!value() || value().trim().length > 0) {
          return null;
        }

        return { kind: 'required', message: this.copy().usernameRequired };
      });

      required(schema.password, {
        error: () => ({ kind: 'required', message: this.copy().passwordRequired }),
      });
    },
    {
      submission: {
        action: async () => {
          this.submitted.set(true);
          const { username, password } = this.model();
          this.loginStore.login({
            username: username.trim(),
            password,
          });
        },
        onInvalid: () => {
          this.submitted.set(true);
          this.loginStore.clearError();
        },
      },
    },
  );

  constructor() {
    this.loginService
      .getAccounts()
      .pipe(takeUntilDestroyed())
      .subscribe((accounts) => this.loginStore.setAccounts(accounts));

    effect(() => {
      if (this.loginStore.isLoggedIn()) {
        void this.router.navigateByUrl('/');
      }
    });
  }

  login(): Promise<boolean> {
    return submit(this.loginForm);
  }

  clearValidation(): void {
    this.submitted.set(false);
    this.loginStore.clearError();
  }
}
