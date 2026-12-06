import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import type { FormValueControl, ValidationError } from '@angular/forms/signals';
import { FloatLabel } from 'primeng/floatlabel';
import type { FloatLabelVariant } from 'primeng/types/floatlabel';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';

@Component({
  selector: 'backoffice-input-text',
  imports: [InputText, IconField, InputIcon, FloatLabel],
  templateUrl: './backoffice-input-text.html',
  styleUrl: '../styles/backoffice-field.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BackofficeInputText implements FormValueControl<string> {
  readonly inputId = input.required<string>();
  readonly label = input('');
  readonly placeholder = input('');
  readonly type = input<'text' | 'email' | 'search' | 'tel'>('text');
  readonly autocomplete = input('off');
  readonly leadingIcon = input<string | undefined>(undefined);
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

  protected readonly isFilled = computed(() => this.value().length > 0);
  protected readonly showError = computed(
    () => (this.showErrors() ?? this.touched()) && this.invalid(),
  );
  protected readonly errorMessage = computed(() =>
    this.showError() ? (this.errors()[0]?.message ?? null) : null,
  );

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }

  protected onBlur(): void {
    this.touch.emit();
  }
}
