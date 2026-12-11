import {CommonModule} from '@angular/common';
import {ChangeDetectionStrategy, Component, input} from '@angular/core';
import {MatIcon} from '@angular/material/icon';
import {TranslatePipe} from '@ngx-translate/core';
import {ObAlertComponent} from '@oblique/oblique';

export interface ProcessLink {
  label: string;
  href: string;
  target?: '_blank' | '_self' | '_parent' | '_top';
  icon?: string; // e.g. 'link_external'
}

export type AlertType = 'info' | 'success' | 'warning' | 'error';

@Component({
  selector: 'app-process-step',
  standalone: true,
  imports: [CommonModule, MatIcon, ObAlertComponent, TranslatePipe],
  templateUrl: './process-step.component.html',
  styleUrl: './process-step.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // Applies the parent component template
    // Reuse styles from process.component.scss via class names
    class: 'steps-card'
  }
})
export class ProcessStepComponent {
  /** 1-based index of the step within the process. */
  step = input.required<number>();
  /** Total number of steps in the process, used for the accessible title. */
  totalSteps = input.required<number>();
  title = input.required<string>();
  subtitle = input<string | undefined>();

  alertType = input<AlertType>('info');
  alertText = input<string | undefined>();

  description = input<string | undefined>();
  links = input<ProcessLink[] | undefined>();
}
