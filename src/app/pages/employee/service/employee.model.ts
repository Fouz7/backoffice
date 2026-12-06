export const EMPLOYEE_GROUPS = [
  'IT',
  'HR',
  'Transaction',
  'Procurement',
  'Asset Management',
  'Vendor Management',
  'Finance',
  'Risk Management',
  'Operations',
  'Legal & Compliance',
] as const;

export type EmployeeGroup = (typeof EMPLOYEE_GROUPS)[number];
export type EmployeeStatus = 'active' | 'inactive';
export type EmployeeSortField =
  | 'username'
  | 'firstName'
  | 'lastName'
  | 'email'
  | 'group'
  | 'status';
export type EmployeeSortDirection = 'asc' | 'desc' | null;
export type EmployeeEditOrigin = 'list' | 'detail';

export interface Employee {
  readonly id: string;
  readonly username: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly birthDate: string;
  readonly basicSalary: number;
  readonly status: EmployeeStatus;
  readonly group: string;
  readonly description: string;
  readonly createdBy: string;
  readonly createdAt: string;
  readonly modifiedBy: string | null;
  readonly modifiedAt: string | null;
}

export interface EmployeeUpsertPayload {
  readonly username: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly birthDate: string;
  readonly basicSalary: number;
  readonly group: string;
  readonly description: string;
  readonly status?: EmployeeStatus;
}

export interface EmployeeState {
  readonly employees: readonly Employee[];
  readonly searchQuery: string;
  readonly groupFilter: string | null;
  readonly statusFilter: EmployeeStatus | null;
  readonly sortField: EmployeeSortField | null;
  readonly sortDirection: EmployeeSortDirection;
  readonly currentPage: number;
  readonly pageSize: number;
  readonly editOrigin: EmployeeEditOrigin;
}
