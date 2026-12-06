import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Drawer } from 'primeng/drawer';
import { Popover } from 'primeng/popover';
import { Tooltip } from 'primeng/tooltip';
import { LanguageSwitcher } from '../language-switcher/language-switcher';
import { ThemeSwitcher } from '../theme-switcher/theme-switcher';

export interface SidebarMenuItem {
  readonly label: string;
  readonly icon: string;
  readonly route: string;
}

export interface SidebarLabels {
  readonly appName: string;
  readonly menuHeading: string;
  readonly language: string;
  readonly theme: string;
  readonly signOut: string;
  readonly notifications: string;
  readonly accountMenu: string;
  readonly closeMenu: string;
}

function readClockParts(): { hour: string; minute: string } {
  const now = new Date();
  return {
    hour: String(now.getHours()).padStart(2, '0'),
    minute: String(now.getMinutes()).padStart(2, '0'),
  };
}

@Component({
  selector: 'backoffice-sidebar',
  imports: [RouterLink, RouterLinkActive, Drawer, Popover, Tooltip, LanguageSwitcher, ThemeSwitcher],
  templateUrl: './backoffice-sidebar.html',
  styleUrl: './backoffice-sidebar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BackofficeSidebar {
  private readonly destroyRef = inject(DestroyRef);
  private readonly accountPopover = viewChild<Popover>('accountPopover');

  readonly collapsed = model(false);
  readonly mobileOpen = model(false);
  readonly items = input.required<readonly SidebarMenuItem[]>();
  readonly labels = input.required<SidebarLabels>();
  readonly unreadCount = input(0);

  readonly signOutClicked = output<void>();
  readonly notificationClicked = output<void>();

  protected readonly clockHour = signal(readClockParts().hour);
  protected readonly clockMinute = signal(readClockParts().minute);

  constructor() {
    const timerId = setInterval(() => {
      const parts = readClockParts();
      this.clockHour.set(parts.hour);
      this.clockMinute.set(parts.minute);
    }, 10000);

    this.destroyRef.onDestroy(() => {
      clearInterval(timerId);
    });
  }

  protected toggleAccountPopover(event: Event): void {
    this.accountPopover()?.toggle(event);
  }

  protected collapseDesktop(): void {
    this.collapsed.set(true);
  }

  protected closeMobile(): void {
    this.mobileOpen.set(false);
  }

  protected onNotificationClick(): void {
    this.mobileOpen.set(false);
    this.notificationClicked.emit();
  }

  protected onSignOut(): void {
    this.accountPopover()?.hide();
    this.mobileOpen.set(false);
    this.signOutClicked.emit();
  }
}
