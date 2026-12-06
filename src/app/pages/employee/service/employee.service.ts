import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import employeesSeed from './employees.json';
import type { Employee } from './employee.model';

export const EMPLOYEE_STORAGE_KEY = 'backoffice-employees-v2';

@Injectable({
  providedIn: 'root',
})
export class EmployeeService {
  private readonly doc = inject(DOCUMENT);

  getSeedEmployees(): readonly Employee[] {
    return (employeesSeed as readonly Employee[]).map((item) => ({ ...item }));
  }

  loadEmployees(): readonly Employee[] {
    const win = this.doc.defaultView;
    try {
      const raw = win?.localStorage.getItem(EMPLOYEE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed as readonly Employee[];
        }
      }
    } catch {}

    const seeded = this.getSeedEmployees();
    this.saveEmployees(seeded);
    return seeded;
  }

  saveEmployees(employees: readonly Employee[]): void {
    try {
      this.doc.defaultView?.localStorage.setItem(EMPLOYEE_STORAGE_KEY, JSON.stringify(employees));
    } catch {}
  }
}
