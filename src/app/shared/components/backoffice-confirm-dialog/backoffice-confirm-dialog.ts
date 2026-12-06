import { ChangeDetectionStrategy, Component, computed, inject, input, model, output } from '@angular/core';
import { Dialog } from 'primeng/dialog';
import { LanguageStore } from '../../services';
import { BackofficeButton } from '../backoffice-button/backoffice-button';

@Component({
  selector: 'backoffice-confirm-dialog',
  imports: [Dialog, BackofficeButton],
  templateUrl: './backoffice-confirm-dialog.html',
  styleUrl: './backoffice-confirm-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BackofficeConfirmDialog {
  private readonly languageStore = inject(LanguageStore);

  readonly visible = model(false);
  readonly title = input('');
  readonly message = input('');
  readonly confirmLabel = input<string | undefined>(undefined);
  readonly cancelLabel = input<string | undefined>(undefined);
  readonly confirmSeverity = input<'primary' | 'danger'>('primary');

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  protected readonly resolvedConfirmLabel = computed(
    () => this.confirmLabel() ?? (this.languageStore.isIndonesian() ? 'Ya' : 'Yes'),
  );
  protected readonly resolvedCancelLabel = computed(
    () => this.cancelLabel() ?? (this.languageStore.isIndonesian() ? 'Tidak' : 'No'),
  );

  protected onCancel(): void {
    this.visible.set(false);
    this.cancelled.emit();
  }

  protected onConfirm(): void {
    this.visible.set(false);
    this.confirmed.emit();
  }
}
