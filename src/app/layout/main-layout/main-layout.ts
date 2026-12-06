import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Tooltip } from 'primeng/tooltip';
import { filter, map, startWith } from 'rxjs';
import { LoginStore } from '../../pages/login/service';
import {
  BackofficeConfirmDialog,
  BackofficeSidebar,
  BackofficeToast,
  type SidebarMenuItem,
} from '../../shared/components';
import { LanguageStore, NotificationStore } from '../../shared/services';
import { LAYOUT_PROPERTIES } from '../layout-properties';

function shouldAutoCollapse(win: Window | null): boolean {
  if (!win) {
    return false;
  }
  return win.innerWidth >= 680 && win.innerWidth <= 1080 && win.innerHeight >= 460;
}

@Component({
  selector: 'main-layout',
  imports: [RouterOutlet, Tooltip, BackofficeSidebar, BackofficeConfirmDialog, BackofficeToast],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayout {
  private readonly doc = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly languageStore = inject(LanguageStore);
  private readonly loginStore = inject(LoginStore);
  protected readonly notificationStore = inject(NotificationStore);

  protected readonly sidebarCollapsed = signal(shouldAutoCollapse(this.doc.defaultView));
  protected readonly mobileDrawerOpen = signal(false);
  protected readonly signOutDialogVisible = signal(false);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  protected readonly copy = computed(() => LAYOUT_PROPERTIES.dict[this.languageStore.language()]);

  protected readonly menuItems = computed<readonly SidebarMenuItem[]>(() => [
    {
      label: this.copy().employeeMenu,
      icon: 'pi pi-users',
      route: '/employees',
    },
  ]);

  protected readonly pageTitle = computed(() => {
    const url = this.currentUrl().split('?')[0];
    const titles = this.copy().pageTitles;

    if (url === '/employees/add') {
      return titles.employeeAdd;
    }

    if (/^\/employees\/[^/]+\/edit$/.test(url)) {
      return titles.employeeEdit;
    }

    if (/^\/employees\/[^/]+$/.test(url)) {
      return titles.employeeDetail;
    }

    if (url === '/employees') {
      return titles.employees;
    }

    return titles.home;
  });

  constructor() {
    const win = this.doc.defaultView;
    if (win) {
      const onResize = (): void => {
        if (shouldAutoCollapse(win)) {
          this.sidebarCollapsed.set(true);
        }
      };
      win.addEventListener('resize', onResize);
      this.destroyRef.onDestroy(() => {
        win.removeEventListener('resize', onResize);
      });
    }
  }

  toggleDesktopSidebar(): void {
    this.sidebarCollapsed.update((collapsed) => !collapsed);
  }

  openMobileDrawer(): void {
    this.mobileDrawerOpen.set(true);
  }

  goToDashboard(): void {
    void this.router.navigateByUrl('/');
  }

  requestSignOut(): void {
    this.signOutDialogVisible.set(true);
  }

  confirmSignOut(): void {
    this.signOutDialogVisible.set(false);
    this.loginStore.logout();
    void this.router.navigateByUrl('/login');
  }
}
