import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { email, FormField, FormRoot, form, required, submit, validate } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import { DatePicker } from 'primeng/datepicker';
import {
  BackofficeButton,
  BackofficeConfirmDialog,
  BackofficeInputDropdown,
  BackofficeInputText,
  type DropdownOption,
} from '../../../shared/components';
import { LanguageStore } from '../../../shared/services';
import { LoginStore } from '../../login/service';
import { EMPLOYEE_PROPERTIES } from '../employee-properties';
import { EMPLOYEE_GROUPS, type EmployeeStatus, EmployeeStore } from '../service';

interface EmployeeFormModel {
  readonly firstName: string;
  readonly lastName: string;
  readonly username: string;
  readonly email: string;
  readonly birthDate: string;
  readonly basicSalary: string;
  readonly group: string;
  readonly description: string;
  readonly status: string;
}

const DECIMAL_PATTERN = /^\d+(\.\d+)?$/;

@Component({
  selector: 'employee-form',
  imports: [
    FormsModule,
    FormRoot,
    FormField,
    DatePicker,
    BackofficeButton,
    BackofficeConfirmDialog,
    BackofficeInputDropdown,
    BackofficeInputText,
  ],
  templateUrl: './employee-form.html',
  styleUrls: ['../../../shared/components/styles/backoffice-field.css', './employee-form.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeForm {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly languageStore = inject(LanguageStore);
  private readonly loginStore = inject(LoginStore);
  readonly employeeStore = inject(EmployeeStore);

  readonly editId = signal<string | null>(this.route.snapshot.paramMap.get('id'));
  readonly isEditMode = computed(() => this.editId() !== null);
  readonly submitted = signal(false);
  readonly saveDialogVisible = signal(false);
  readonly today = new Date();

  protected readonly copy = computed(() => EMPLOYEE_PROPERTIES.dict[this.languageStore.language()]);
  protected readonly groupOptions = computed<readonly DropdownOption[]>(() =>
    EMPLOYEE_GROUPS.map((group) => ({ label: group, value: group })),
  );
  protected readonly statusOptions = computed<readonly DropdownOption[]>(() => [
    { label: this.copy().active, value: 'active' },
    { label: this.copy().inactive, value: 'inactive' },
  ]);

  readonly model = signal<EmployeeFormModel>({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    birthDate: '',
    basicSalary: '',
    group: '',
    description: '',
    status: 'active',
  });

  protected readonly birthDateValue = computed<Date | null>(() => {
    const raw = this.model().birthDate;
    return raw ? new Date(raw) : null;
  });

  readonly employeeForm = form(
    this.model,
    (schema) => {
      required(schema.firstName, {
        error: () => ({ kind: 'required', message: this.copy().form.errors.firstNameRequired }),
      });
      required(schema.lastName, {
        error: () => ({ kind: 'required', message: this.copy().form.errors.lastNameRequired }),
      });
      required(schema.username, {
        error: () => ({ kind: 'required', message: this.copy().form.errors.usernameRequired }),
      });
      validate(schema.username, ({ value }) => {
        const trimmed = value().trim();
        if (!trimmed) {
          return null;
        }

        if (this.employeeStore.isUsernameTaken(trimmed, this.editId() ?? undefined)) {
          return { kind: 'unique', message: this.copy().form.errors.usernameTaken };
        }

        return null;
      });
      required(schema.email, {
        error: () => ({ kind: 'required', message: this.copy().form.errors.emailRequired }),
      });
      email(schema.email, {
        error: () => ({ kind: 'email', message: this.copy().form.errors.emailInvalid }),
      });
      required(schema.birthDate, {
        error: () => ({ kind: 'required', message: this.copy().form.errors.birthDateRequired }),
      });
      required(schema.basicSalary, {
        error: () => ({ kind: 'required', message: this.copy().form.errors.basicSalaryRequired }),
      });
      validate(schema.basicSalary, ({ value }) => {
        const raw = value().trim();
        if (!raw) {
          return null;
        }

        if (!DECIMAL_PATTERN.test(raw) || Number(raw) <= 0) {
          return { kind: 'decimal', message: this.copy().form.errors.basicSalaryInvalid };
        }

        return null;
      });
      required(schema.group, {
        error: () => ({ kind: 'required', message: this.copy().form.errors.groupRequired }),
      });
      required(schema.description, {
        error: () => ({ kind: 'required', message: this.copy().form.errors.descriptionRequired }),
      });
    },
    {
      submission: {
        action: async () => {
          this.submitted.set(true);
          this.saveDialogVisible.set(true);
        },
        onInvalid: () => {
          this.submitted.set(true);
        },
      },
    },
  );

  constructor() {
    const id = this.editId();
    if (id) {
      const existing = this.employeeStore.getById(id);
      if (!existing) {
        void this.router.navigateByUrl('/employees');
        return;
      }

      this.model.set({
        firstName: existing.firstName,
        lastName: existing.lastName,
        username: existing.username,
        email: existing.email,
        birthDate: existing.birthDate,
        basicSalary: String(existing.basicSalary),
        group: existing.group,
        description: existing.description,
        status: existing.status,
      });
    }
  }

  requestSave(): Promise<boolean> {
    return submit(this.employeeForm);
  }

  confirmSave(): void {
    const current = this.model();
    const actor = this.loginStore.user()?.displayName ?? 'Administrator';
    const payload = {
      firstName: current.firstName.trim(),
      lastName: current.lastName.trim(),
      username: current.username.trim(),
      email: current.email.trim(),
      birthDate: current.birthDate,
      basicSalary: Number(current.basicSalary),
      group: current.group,
      description: current.description.trim(),
      status: (current.status === 'inactive' ? 'inactive' : 'active') as EmployeeStatus,
    };

    const id = this.editId();
    if (id) {
      this.employeeStore.updateEmployee(id, payload, actor);
      this.navigateBackAfterEdit(id);
      return;
    }

    this.employeeStore.addEmployee(payload, actor);
    void this.router.navigate(['/employees']);
  }

  cancel(): void {
    const id = this.editId();
    if (id) {
      this.navigateBackAfterEdit(id);
      return;
    }

    void this.router.navigate(['/employees']);
  }

  onBirthDateChange(date: Date | null): void {
    this.model.update((prev) => ({
      ...prev,
      birthDate: date ? date.toISOString() : '',
    }));
  }

  onSalaryKeyDown(event: KeyboardEvent): void {
    const allowedControlKeys = [
      'Backspace',
      'Delete',
      'Tab',
      'ArrowLeft',
      'ArrowRight',
      'Home',
      'End',
      'Enter',
    ];
    if (event.ctrlKey || event.metaKey || allowedControlKeys.includes(event.key)) {
      return;
    }

    if (event.key === '.') {
      if (this.model().basicSalary.includes('.')) {
        event.preventDefault();
      }
      return;
    }

    if (!/^\d$/.test(event.key)) {
      event.preventDefault();
    }
  }

  onDescriptionInput(event: Event): void {
    const value = (event.target as HTMLTextAreaElement).value;
    this.model.update((prev) => ({ ...prev, description: value }));
  }

  private navigateBackAfterEdit(id: string): void {
    if (this.employeeStore.editOrigin() === 'detail') {
      void this.router.navigate(['/employees', id]);
      return;
    }

    void this.router.navigate(['/employees']);
  }
}
