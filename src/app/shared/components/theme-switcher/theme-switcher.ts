import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Tooltip } from 'primeng/tooltip';
import { LanguageStore, type ThemeMode, ThemeStore } from '../../services';

interface ThemeOption {
  readonly mode: ThemeMode;
  readonly icon: string;
  readonly labelId: string;
  readonly labelEn: string;
}

const THEME_OPTIONS: readonly ThemeOption[] = [
  { mode: 'light', icon: 'pi pi-sun', labelId: 'Mode Terang', labelEn: 'Light Mode' },
  { mode: 'system', icon: 'pi pi-desktop', labelId: 'Ikuti Sistem', labelEn: 'System Theme' },
  { mode: 'dark', icon: 'pi pi-moon', labelId: 'Mode Gelap', labelEn: 'Dark Mode' },
];

@Component({
  selector: 'theme-switcher',
  imports: [Tooltip],
  templateUrl: './theme-switcher.html',
  styleUrls: ['../styles/switcher-control.css', './theme-switcher.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeSwitcher {
  readonly themeStore = inject(ThemeStore);
  private readonly languageStore = inject(LanguageStore);

  protected readonly options = computed(() => {
    const isId = this.languageStore.isIndonesian();
    return THEME_OPTIONS.map((option) => ({
      mode: option.mode,
      icon: option.icon,
      label: isId ? option.labelId : option.labelEn,
    }));
  });

  protected readonly groupLabel = computed(() =>
    this.languageStore.isIndonesian() ? 'Pilihan tema' : 'Theme selector',
  );

  protected readonly thumbTransform = computed(
    () => `translateX(${this.themeStore.activeIndex() * 100}%)`,
  );

  selectTheme(mode: ThemeMode): void {
    this.themeStore.setTheme(mode);
  }
}
