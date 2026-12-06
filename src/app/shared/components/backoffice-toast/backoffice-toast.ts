import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Toast } from 'primeng/toast';

@Component({
  selector: 'backoffice-toast',
  imports: [Toast],
  templateUrl: './backoffice-toast.html',
  styleUrl: './backoffice-toast.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BackofficeToast {}
