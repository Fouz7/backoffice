import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { definePreset } from '@primeuix/themes';
import Material from '@primeuix/themes/material';
import { MessageService } from 'primeng/api';
import { providePrimeNG } from 'primeng/config';

import { routes } from './app.routes';
import { LanguageStore, ThemeStore } from './shared/services';

export const BackofficeMaterialPreset = definePreset(Material, {
  semantic: {
    primary: {
      50: '#eef4fa',
      100: '#d1e8f8',
      200: '#a3d1f0',
      300: '#6bb3e0',
      400: '#2d7fb8',
      500: '#0c3b67',
      600: '#0a3257',
      700: '#082947',
      800: '#061f37',
      900: '#041526',
      950: '#020b15',
    },
    formField: {
      borderRadius: '14px',
      shadow: 'var(--shadow-input)',
    },
    overlay: {
      select: {
        borderRadius: '14px',
        shadow: '0 6px 16px rgba(0, 0, 0, 0.14)',
      },
      popover: {
        borderRadius: '14px',
        shadow: '0 8px 20px rgba(0, 0, 0, 0.18)',
      },
      modal: {
        borderRadius: '16px',
        shadow: '0 12px 28px rgba(0, 0, 0, 0.24)',
      },
    },
    colorScheme: {
      light: {
        primary: {
          color: '#0c3b67',
          contrastColor: '#ffffff',
          hoverColor: '#0a3257',
          activeColor: '#082947',
        },
        formField: {
          background: '#f8fbff',
          filledBackground: '#f1f5f9',
          borderColor: 'rgb(12 59 103 / 0.16)',
          hoverBorderColor: 'rgb(12 59 103 / 0.48)',
          focusBorderColor: '#0c3b67',
          color: '#0f172a',
          placeholderColor: '#64748b',
          floatLabelColor: '#64748b',
          floatLabelFocusColor: '#0c3b67',
          floatLabelActiveColor: '#0c3b67',
          iconColor: '#475569',
        },
      },
      dark: {
        primary: {
          color: '#587c99',
          contrastColor: '#ffffff',
          hoverColor: '#698dab',
          activeColor: '#496a85',
        },
        formField: {
          background: '#191d24',
          filledBackground: '#21262e',
          borderColor: 'rgb(209 232 248 / 0.2)',
          hoverBorderColor: 'rgb(88 124 153 / 0.72)',
          focusBorderColor: '#587c99',
          color: '#f8fafc',
          placeholderColor: '#94a3b8',
          floatLabelColor: '#94a3b8',
          floatLabelFocusColor: '#587c99',
          floatLabelActiveColor: '#587c99',
          iconColor: '#94a3b8',
        },
        surface: {
          0: '#ffffff',
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#334155',
          700: '#2b313a',
          800: '#21262e',
          900: '#191d24',
          950: '#040508',
        },
      },
    },
  },
  components: {
    tooltip: {
      root: {
        borderRadius: '10px',
        fontSize: '0.75rem',
        padding: '0.375rem 0.625rem',
        shadow: '0 4px 12px rgba(0, 0, 0, 0.16)',
      },
    },
  },
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    MessageService,
    provideAppInitializer(() => {
      inject(ThemeStore);
      inject(LanguageStore);
    }),
    providePrimeNG({
      license: 'eyJpZCI6Ijc1NDlmNjhjLWVhNWItNGFkYy1iZjgwLTI0YjE3NDM5MjBkOCIsInByb2R1Y3QiOiJwcmltZXVpIiwidGllciI6ImNvbW11bml0eSIsInR5cGUiOiJkZXYiLCJpYXQiOjE3OTY0NTkyODYsImV4cCI6MTgyNzk5NTI4Nn0.cHAuO1BVsLIXe5Mw_vzbZOsgRXAELXv0bWVf5xfqREpt-5nJ1O6jCvjJ7w_666kRF0csu-AykdUgYuXw57UrAg',
      ripple: true,
      theme: {
        preset: BackofficeMaterialPreset,
        options: {
          darkModeSelector: '.app-dark',
          cssLayer: {
            name: 'primeng',
            order: 'theme, base, primeng',
          },
        },
      },
    }),
  ],
};
