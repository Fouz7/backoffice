import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import type { FormValueControl, ValidationError } from '@angular/forms/signals';
import { FloatLabel } from 'primeng/floatlabel';
import type { FloatLabelVariant } from 'primeng/types/floatlabel';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputPassword } from 'primeng/inputpassword';

@Component({
  selector: 'backoffice-input-password',
  imports: [InputPassword, IconField, InputIcon, FloatLabel],
  templateUrl: './backoffice-input-password.html',
  styleUrls: ['../styles/backoffice-field.css', './backoffice-input-password.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BackofficeInputPassword implements FormValueControl<string> {
  readonly inputId = input.required<string>();
  readonly label = input('');
  readonly placeholder = input('');
  readonly autocomplete = input('current-password');
  readonly leadingIcon = input<string | undefined>(undefined);
  readonly toggleMask = input(true);
  readonly fluid = input(true);
  readonly isFloatLabel = input(false);
  readonly floatLabelVariant = input<FloatLabelVariant>('on');
  readonly showErrors = input<boolean | null>(null);

  readonly value = model('');
  readonly disabled = input(false);
  readonly invalid = input(false);
  readonly touched = input(false);
  readonly required = input(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly touch = output<void>();

  protected readonly isMasked = signal(true);
  protected readonly isFilled = computed(() => this.value().length > 0);
  protected readonly showError = computed(
    () => (this.showErrors() ?? this.touched()) && this.invalid(),
  );
  protected readonly errorMessage = computed(() =>
    this.showError() ? (this.errors()[0]?.message ?? null) : null,
  );
  protected readonly toggleIconClass = computed(() =>
    this.isMasked() ? 'pi pi-eye' : 'pi pi-eye-slash',
  );

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }

  protected onBlur(): void {
    this.touch.emit();
  }

  protected toggleMaskVisibility(): void {
    if (this.disabled()) {
      return;
    }

    this.isMasked.update((masked) => !masked);
  }
}
