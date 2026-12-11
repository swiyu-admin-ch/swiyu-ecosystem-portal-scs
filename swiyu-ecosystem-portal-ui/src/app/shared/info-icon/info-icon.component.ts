import {Component, input} from '@angular/core';
import {MatIcon} from '@angular/material/icon';
import {TranslatePipe} from '@ngx-translate/core';
import {ObEToggleType, ObPopoverDirective} from '@oblique/oblique';

@Component({
  selector: 'app-info-icon',
  imports: [MatIcon, ObPopoverDirective, TranslatePipe],
  templateUrl: './info-icon.component.html',
  styleUrl: './info-icon.component.scss'
})
export class InfoIconComponent {
  /** Accessible name of the icon. Defaults to the generic "More info" translation when omitted. */
  readonly ariaLabel = input<string>();
  protected toggleTypeHover = ObEToggleType.HOVER;
}
