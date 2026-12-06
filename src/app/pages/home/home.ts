import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EmployeeGroupWidget } from './employee-group-widget/employee-group-widget';
import { EmployeeStatusWidget } from './employee-status-widget/employee-status-widget';
import { NotificationWidget } from './notification-widget/notification-widget';

@Component({
  selector: 'home',
  imports: [EmployeeStatusWidget, EmployeeGroupWidget, NotificationWidget],
  templateUrl: './home.html',
  styleUrl: './home.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {}
