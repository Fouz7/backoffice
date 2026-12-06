import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  ButtonDirective,
  ButtonIcon,
  ButtonLabel,
  type ButtonSeverity,
  type ButtonSize,
  type ButtonVariant,
} from 'primeng/button';

@Component({
  selector: 'backoffice-button',
  imports: [ButtonDirective, ButtonIcon, ButtonLabel],
  templateUrl: './backoffice-button.html',
  styleUrl: './backoffice-button.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-fluid]': 'fluid()',
  },
})
export class BackofficeButton {
  readonly label = input('');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly severity = input<ButtonSeverity>('primary');
  readonly variant = input<ButtonVariant | undefined>(undefined);
  readonly size = input<ButtonSize | undefined>(undefined);
  readonly icon = input<string | undefined>(undefined);
  readonly fluid = input(false);
  readonly rounded = input(false);
  readonly raised = input(false);
  readonly disabled = input(false);
  readonly loading = input(false);

  readonly clicked = output<MouseEvent>();

  protected readonly isDisabled = computed(() => this.disabled() || this.loading());
  protected readonly buttonClass = computed(() =>
    this.severity() === 'primary' && !this.variant()
      ? 'backoffice-button backoffice-button-brand'
      : 'backoffice-button',
  );

  protected onClick(event: MouseEvent): void {
    if (this.isDisabled()) {
      event.preventDefault();
      return;
    }

    this.clicked.emit(event);
  }
}
