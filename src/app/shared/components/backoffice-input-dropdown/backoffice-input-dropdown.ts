import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { FormValueControl, ValidationError } from '@angular/forms/signals';
import { FloatLabel } from 'primeng/floatlabel';
import { Select } from 'primeng/select';
import type { FloatLabelVariant } from 'primeng/types/floatlabel';

export interface DropdownOption {
  readonly label: string;
  readonly value: string;
}

@Component({
  selector: 'backoffice-input-dropdown',
  imports: [FormsModule, Select, FloatLabel],
  templateUrl: './backoffice-input-dropdown.html',
  styleUrls: ['../styles/backoffice-field.css', './backoffice-input-dropdown.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BackofficeInputDropdown implements FormValueControl<string> {
  readonly inputId = input.required<string>();
  readonly label = input('');
  readonly placeholder = input('');
  readonly options = input<readonly DropdownOption[]>([]);
  readonly filter = input(true);
  readonly showClear = input(false);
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
  protected readonly mutableOptions = computed(() => [...this.options()]);

  protected onValueChange(nextValue: string | null): void {
    this.value.set(nextValue ?? '');
  }

  protected onBlur(): void {
    this.touch.emit();
  }
}
