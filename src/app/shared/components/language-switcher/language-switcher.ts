import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Tooltip } from 'primeng/tooltip';
import { LanguageStore } from '../../services';

@Component({
  selector: 'language-switcher',
  imports: [Tooltip],
  templateUrl: './language-switcher.html',
  styleUrls: ['../styles/switcher-control.css', './language-switcher.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageSwitcher {
  readonly languageStore = inject(LanguageStore);

  protected readonly isIndonesian = this.languageStore.isIndonesian;
  protected readonly isEnglish = this.languageStore.isEnglish;
  protected readonly ariaLabel = computed(() =>
    this.isIndonesian() ? 'Ubah bahasa ke English' : 'Switch language to Bahasa Indonesia',
  );

  toggle(): void {
    this.languageStore.toggleLanguage();
  }
}
